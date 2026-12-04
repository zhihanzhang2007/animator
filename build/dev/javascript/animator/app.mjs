//# sourceMappingURL=app.mjs.map
import * as $dict from "../gleam_stdlib/gleam/dict.mjs";
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, shape_slider, speed, drawings, current_drawing) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.drawings = drawings;
    this.current_drawing = current_drawing;
  }
}
export const Model$Model = (source, code_open, output, shape_slider, speed, drawings, current_drawing) =>
  new Model(source,
  code_open,
  output,
  shape_slider,
  speed,
  drawings,
  current_drawing);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$5 = (value) => value.drawings;
export const Model$Model$current_drawing = (value) => value.current_drawing;
export const Model$Model$6 = (value) => value.current_drawing;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let $ = $data.load_library($examples.all);
  let drawings = $[0];
  let current = $[1];
  let _block;
  let $1 = $dict.get(drawings, current);
  if ($1 instanceof Ok) {
    let code = $1[0];
    _block = code;
  } else {
    _block = default_code;
  }
  let source = _block;
  return [
    new Model(source, true, "", 10, 1.0, drawings, current),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function parse_speed(text) {
  let $ = $float.parse(text);
  if ($ instanceof Ok) {
    return $;
  } else {
    let $1 = $int.parse(text);
    if ($1 instanceof Ok) {
      let n = $1[0];
      return new Ok($int.to_float(n));
    } else {
      return new Error(undefined);
    }
  }
}

function redraw(model) {
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        "",
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
      ),
      $effect.from(
        (_) => {
          let rendered_paths = $list.map(
            paths,
            (path) => { return $render.render_path(path, "#7DE2FF"); },
          );
          $render.set_drawing(rendered_paths);
          return $render.reset_clock();
        },
      ),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        msg,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
      ),
      $effect.from(
        (_) => {
          $render.set_drawing($List$Empty$const);
          return $render.reset_clock();
        },
      ),
    ];
  }
}

function open_drawing(model, name) {
  let $ = $dict.get(model.drawings, name);
  if ($ instanceof Ok) {
    let source = $[0];
    let model$1 = new Model(
      source,
      model.code_open,
      model.output,
      model.shape_slider,
      model.speed,
      model.drawings,
      name,
    );
    $data.save_library(model$1.drawings, name);
    let $1 = redraw(model$1);
    let new_model = $1[0];
    let drawing_effect = $1[1];
    return [
      new_model,
      $effect.batch(
        listPrepend(
          $editor.mount(source, (var0) => { return new SetCode(var0); }),
          listPrepend(drawing_effect, $List$Empty$const),
        ),
      ),
    ];
  } else {
    return [model, $effect.none()];
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let drawings = $dict.insert(model.drawings, model.current_drawing, text);
    $data.save_library(drawings, model.current_drawing);
    let model$1 = new Model(
      text,
      model.code_open,
      model.output,
      model.shape_slider,
      model.speed,
      drawings,
      model.current_drawing,
    );
    return redraw(model$1);
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.output,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShape) {
    let text = msg[0];
    let $ = $int.parse(text);
    if ($ instanceof Ok) {
      let n = $[0];
      return redraw(
        new Model(
          model.source,
          model.code_open,
          model.output,
          n,
          model.speed,
          model.drawings,
          model.current_drawing,
        ),
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let text = msg[0];
    let $ = parse_speed(text);
    if ($ instanceof Ok) {
      let rate = $[0];
      return [
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.shape_slider,
          rate,
          model.drawings,
          model.current_drawing,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else {
    let name = msg[0];
    if (name === "") {
      let new_name = $data.prompt_drawing_name();
      if (new_name === "") {
        return [model, $effect.none()];
      } else {
        let $ = $dict.get(model.drawings, new_name);
        if ($ instanceof Ok) {
          return open_drawing(model, new_name);
        } else {
          let drawings = $dict.insert(model.drawings, new_name, default_code);
          return open_drawing(
            new Model(
              model.source,
              model.code_open,
              model.output,
              model.shape_slider,
              model.speed,
              drawings,
              model.current_drawing,
            ),
            new_name,
          );
        }
      }
    } else {
      return open_drawing(model, name);
    }
  }
}

function view_library(model) {
  let _block;
  let _pipe = model.drawings;
  let _pipe$1 = $dict.keys(_pipe);
  let _pipe$2 = $list.sort(_pipe$1, $string.compare);
  _block = $list.map(
    _pipe$2,
    (name) => {
      return $html.option(
        listPrepend(
          $attr.value(name),
          listPrepend(
            $attr.selected(name === model.current_drawing),
            $List$Empty$const,
          ),
        ),
        name,
      );
    },
  );
  let options = _block;
  return $html.select(
    listPrepend(
      $attr.attribute("data-test-id", "drawing-select"),
      listPrepend(
        $attr.value(model.current_drawing),
        listPrepend(
          $event.on_input((var0) => { return new SelectDrawing(var0); }),
          $List$Empty$const,
        ),
      ),
    ),
    $list.append(
      options,
      listPrepend(
        $html.option(
          listPrepend($attr.value(""), $List$Empty$const),
          "+ New drawing",
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      view_library(model),
      listPrepend(
        $html.label(
          $List$Empty$const,
          listPrepend($html.text("Shape"), $List$Empty$const),
        ),
        listPrepend(
          $html.input(
            listPrepend(
              $attr.attribute("type", "range"),
              listPrepend(
                $attr.attribute("min", "0"),
                listPrepend(
                  $attr.attribute("max", "100"),
                  listPrepend(
                    $attr.attribute("step", "1"),
                    listPrepend(
                      $attr.attribute("data-test-id", "shape-slider"),
                      listPrepend(
                        $attr.value($int.to_string(model.shape_slider)),
                        listPrepend(
                          $event.on_input(
                            (var0) => { return new SetShape(var0); },
                          ),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
          listPrepend(
            $html.label(
              $List$Empty$const,
              listPrepend($html.text("Speed"), $List$Empty$const),
            ),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.attribute("type", "range"),
                  listPrepend(
                    $attr.attribute("min", "-3"),
                    listPrepend(
                      $attr.attribute("max", "3"),
                      listPrepend(
                        $attr.attribute("step", "0.1"),
                        listPrepend(
                          $attr.attribute("data-test-id", "speed-slider"),
                          listPrepend(
                            $attr.value($float.to_string(model.speed)),
                            listPrepend(
                              $event.on_input(
                                (var0) => { return new SetSpeed(var0); },
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.canvas(
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
        ),
        listPrepend(
          view_controls(model),
          listPrepend(
            $html.pre(
              listPrepend($attr.class$("output"), $List$Empty$const),
              listPrepend($html.text(model.output), $List$Empty$const),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      331,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 9354,
        end: 9403,
        pattern_start: 9365,
        pattern_end: 9370
      }
    )
  }
  return undefined;
}
