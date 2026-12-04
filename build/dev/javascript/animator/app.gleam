//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import examples
import gleam/dict
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = ""

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    output: String,
    shape_slider: Int,
    speed: Float,
    drawings: dict.Dict(String, String),
    current_drawing: String,
  )
}

pub type Msg {
  SetCode(String)

  // Layout controls
  ToggleCode
  SetShape(String)
  SetSpeed(String)
  SelectDrawing(String)
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let #(drawings, current) = data.load_library(examples.all)

  let source = case dict.get(drawings, current) {
    Ok(code) -> code
    Error(_) -> default_code
  }

  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      shape_slider: 10,
      speed: 1.0,
      drawings: drawings,
      current_drawing: current,
    ),
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

fn parse_speed(text: String) -> Result(Float, Nil) {
  case float.parse(text) {
    Ok(rate) -> Ok(rate)
    Error(_) ->
      case int.parse(text) {
        Ok(n) -> Ok(int.to_float(n))
        Error(_) -> Error(Nil)
      }
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    SetCode(text) -> {
      let drawings = dict.insert(model.drawings, model.current_drawing, text)

      data.save_library(drawings, model.current_drawing)

      let model = Model(..model, source: text, drawings: drawings)

      redraw(model)
    }

    SetShape(text) ->
      case int.parse(text) {
        Ok(n) -> redraw(Model(..model, shape_slider: n))

        Error(_) -> #(model, effect.none())
      }

    SetSpeed(text) ->
      case parse_speed(text) {
        Ok(rate) -> #(
          Model(..model, speed: rate),
          effect.from(fn(_) { render.set_speed(rate) }),
        )

        Error(_) -> #(model, effect.none())
      }

    SelectDrawing(name) ->
      case name {
        "" -> {
          let new_name = data.prompt_drawing_name()

          case new_name {
            "" -> #(model, effect.none())

            _ ->
              case dict.get(model.drawings, new_name) {
                Ok(_) -> open_drawing(model, new_name)

                Error(_) -> {
                  let drawings =
                    dict.insert(model.drawings, new_name, default_code)

                  open_drawing(Model(..model, drawings: drawings), new_name)
                }
              }
          }
        }

        _ -> open_drawing(model, name)
      }
  }
}

fn redraw(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, model.source) {
    Ok(paths) -> #(
      Model(..model, output: ""),
      effect.from(fn(_) {
        let rendered_paths =
          list.map(paths, fn(path) { render.render_path(path, "#7DE2FF") })

        render.set_drawing(rendered_paths)
        render.reset_clock()
      }),
    )

    Error(msg) -> #(
      Model(..model, output: msg),
      effect.from(fn(_) {
        render.set_drawing([])
        render.reset_clock()
      }),
    )
  }
}

fn open_drawing(model: Model, name: String) -> #(Model, Effect(Msg)) {
  case dict.get(model.drawings, name) {
    Error(_) -> #(model, effect.none())

    Ok(source) -> {
      let model = Model(..model, current_drawing: name, source: source)

      data.save_library(model.drawings, name)

      let #(new_model, drawing_effect) = redraw(model)

      #(
        new_model,
        effect.batch([
          editor.mount(source, SetCode),
          drawing_effect,
        ]),
      )
    }
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_library(model: Model) -> Element(Msg) {
  let options =
    model.drawings
    |> dict.keys
    |> list.sort(string.compare)
    |> list.map(fn(name) {
      html.option(
        [
          attr.value(name),
          attr.selected(name == model.current_drawing),
        ],
        name,
      )
    })

  html.select(
    [
      attr.attribute("data-test-id", "drawing-select"),
      attr.value(model.current_drawing),
      event.on_input(SelectDrawing),
    ],
    list.append(options, [
      html.option([attr.value("")], "+ New drawing"),
    ]),
  )
}

fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    view_library(model),
    html.label([], [html.text("Shape")]),
    html.input([
      attr.attribute("type", "range"),
      attr.attribute("min", "0"),
      attr.attribute("max", "100"),
      attr.attribute("step", "1"),
      attr.attribute("data-test-id", "shape-slider"),
      attr.value(int.to_string(model.shape_slider)),
      event.on_input(SetShape),
    ]),
    html.label([], [html.text("Speed")]),
    html.input([
      attr.attribute("type", "range"),
      attr.attribute("min", "-3"),
      attr.attribute("max", "3"),
      attr.attribute("step", "0.1"),
      attr.attribute("data-test-id", "speed-slider"),
      attr.value(float.to_string(model.speed)),
      event.on_input(SetSpeed),
    ]),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.canvas([
      attr.id("animation-canvas"),
      attr.class("canvas"),
    ]),
    view_controls(model),
    html.pre([attr.class("output")], [
      html.text(model.output),
    ]),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
