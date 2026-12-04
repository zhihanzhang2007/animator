//# sourceMappingURL=data.mjs.map
import * as $dict from "../gleam_stdlib/gleam/dict.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import { Ok, Error, Empty as $Empty } from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

function escape_name(name) {
  let _pipe = name;
  let _pipe$1 = $string.replace(_pipe, "%", "%25");
  return $string.replace(_pipe$1, "\n", "%0A");
}

export function save_library(drawings, current) {
  let names = $dict.keys(drawings);
  $list.each(
    $dict.to_list(drawings),
    (entry) => {
      let name = entry[0];
      let source = entry[1];
      return storage_set("animator.drawing." + name, source);
    },
  );
  let _block;
  let _pipe = names;
  let _pipe$1 = $list.map(_pipe, escape_name);
  _block = $string.join(_pipe$1, "\n");
  let encoded_names = _block;
  storage_set("animator.names", encoded_names);
  return storage_set("animator.current", current);
}

function unescape_name(name) {
  let _pipe = name;
  let _pipe$1 = $string.replace(_pipe, "%0A", "\n");
  return $string.replace(_pipe$1, "%25", "%");
}

export function load_library(defaults) {
  let _block;
  let $ = storage_get("animator.names");
  if ($ instanceof Ok) {
    let names = $[0];
    let _pipe = names;
    let _pipe$1 = $string.split(_pipe, "\n");
    let _pipe$2 = $list.map(_pipe$1, unescape_name);
    let _pipe$3 = $list.filter_map(
      _pipe$2,
      (name) => {
        let $1 = storage_get("animator.drawing." + name);
        if ($1 instanceof Ok) {
          let source = $1[0];
          return new Ok([name, source]);
        } else {
          return new Error(undefined);
        }
      },
    );
    _block = $dict.from_list(_pipe$3);
  } else {
    _block = $dict.from_list(defaults);
  }
  let drawings = _block;
  let _block$1;
  let $1 = $dict.size(drawings);
  if ($1 === 0) {
    _block$1 = $dict.from_list(defaults);
  } else {
    _block$1 = drawings;
  }
  let drawings$1 = _block$1;
  let _block$2;
  if (defaults instanceof $Empty) {
    _block$2 = "";
  } else {
    let name = defaults.head[0];
    _block$2 = name;
  }
  let fallback = _block$2;
  let _block$3;
  let $2 = storage_get("animator.current");
  if ($2 instanceof Ok) {
    let name = $2[0];
    _block$3 = name;
  } else {
    _block$3 = fallback;
  }
  let current = _block$3;
  let _block$4;
  let $3 = $dict.get(drawings$1, current);
  if ($3 instanceof Ok) {
    _block$4 = current;
  } else {
    _block$4 = fallback;
  }
  let current$1 = _block$4;
  return [drawings$1, current$1];
}
