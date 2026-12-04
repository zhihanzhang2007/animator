//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import gleam/dict
import gleam/list
import gleam/string

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

pub fn save_library(
  drawings: dict.Dict(String, String),
  current: String,
) -> Nil {
  let names = dict.keys(drawings)

  list.each(dict.to_list(drawings), fn(entry) {
    let #(name, source) = entry
    storage_set("animator.drawing." <> name, source)
  })

  let encoded_names =
    names
    |> list.map(escape_name)
    |> string.join("\n")

  storage_set("animator.names", encoded_names)
  storage_set("animator.current", current)
}

pub fn load_library(
  defaults: List(#(String, String)),
) -> #(dict.Dict(String, String), String) {
  let drawings = case storage_get("animator.names") {
    Error(_) -> dict.from_list(defaults)
    Ok(names) ->
      names
      |> string.split("\n")
      |> list.map(unescape_name)
      |> list.filter_map(fn(name) {
        case storage_get("animator.drawing." <> name) {
          Ok(source) -> Ok(#(name, source))
          Error(_) -> Error(Nil)
        }
      })
      |> dict.from_list
  }

  let drawings = case dict.size(drawings) {
    0 -> dict.from_list(defaults)
    _ -> drawings
  }

  let fallback = case defaults {
    [#(name, _), ..] -> name
    [] -> ""
  }

  let current = case storage_get("animator.current") {
    Ok(name) -> name
    Error(_) -> fallback
  }

  let current = case dict.get(drawings, current) {
    Ok(_) -> current
    Error(_) -> fallback
  }

  #(drawings, current)
}

fn escape_name(name: String) -> String {
  name
  |> string.replace("%", "%25")
  |> string.replace("\n", "%0A")
}

fn unescape_name(name: String) -> String {
  name
  |> string.replace("%0A", "\n")
  |> string.replace("%25", "%")
}
