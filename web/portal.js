"use strict";
(() => {
  // node_modules/dompurify/dist/purify.es.mjs
  function _OverloadYield(e, d) {
    this.v = e, this.k = d;
  }
  function _arrayLikeToArray(r, a) {
    (null == a || a > r.length) && (a = r.length);
    for (var e = 0, n2 = Array(a); e < a; e++) n2[e] = r[e];
    return n2;
  }
  function _iterableToArrayLimit(r, t) {
    var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
    if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r;
    if (null != e) {
      var l, n2, i, a, u = [], o = true, f = false;
      try {
        if (i = (e = e.call(r)).next, 0 === t) {
          if (Object(e) !== e) return;
          o = false;
        } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = true) ;
      } catch (r2) {
        f = true, n2 = r2;
      } finally {
        try {
          if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return;
        } finally {
          if (f) throw n2;
        }
      }
      return u;
    }
  }
  function _nonIterableRest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  function _slicedToArray(r, e) {
    return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
  }
  function _unsupportedIterableToArray(r, a) {
    if (r) {
      if ("string" == typeof r) return _arrayLikeToArray(r, a);
      var t = {}.toString.call(r).slice(8, -1);
      return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
    }
  }
  function AsyncGenerator(e) {
    var t, n2;
    function resume(t2, n3) {
      try {
        var r = e[t2](n3), o = r.value, u = o instanceof _OverloadYield;
        Promise.resolve(u ? o.v : o).then(function(n4) {
          if (u) {
            var i = "return" === t2 && o.k ? t2 : "next";
            if (!o.k || n4.done) return resume(i, n4);
            n4 = e[i](n4).value;
          }
          settle(!!r.done, n4);
        }, function(e2) {
          resume("throw", e2);
        });
      } catch (e2) {
        settle(2, e2);
      }
    }
    function settle(e2, r) {
      2 === e2 ? t.reject(r) : t.resolve({
        value: r,
        done: e2
      }), (t = t.next) ? resume(t.key, t.arg) : n2 = null;
    }
    this._invoke = function(e2, r) {
      return new Promise(function(o, u) {
        var i = {
          key: e2,
          arg: r,
          resolve: o,
          reject: u,
          next: null
        };
        n2 ? n2 = n2.next = i : (t = n2 = i, resume(e2, r));
      });
    }, "function" != typeof e.return && (this.return = void 0);
  }
  AsyncGenerator.prototype["function" == typeof Symbol && Symbol.asyncIterator || "@@asyncIterator"] = function() {
    return this;
  }, AsyncGenerator.prototype.next = function(e) {
    return this._invoke("next", e);
  }, AsyncGenerator.prototype.throw = function(e) {
    return this._invoke("throw", e);
  }, AsyncGenerator.prototype.return = function(e) {
    return this._invoke("return", e);
  };
  var entries = Object.entries;
  var objectKeys = Object.keys;
  var setPrototypeOf = Object.setPrototypeOf;
  var isFrozen = Object.isFrozen;
  var getPrototypeOf = Object.getPrototypeOf;
  var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  var freeze = Object.freeze;
  var seal = Object.seal;
  var create = Object.create;
  var _ref = typeof Reflect !== "undefined" && Reflect;
  var apply = _ref.apply;
  var construct = _ref.construct;
  if (!freeze) freeze = function freeze2(x) {
    return x;
  };
  if (!seal) seal = function seal2(x) {
    return x;
  };
  if (!apply) apply = function apply2(func, thisArg) {
    for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
    return func.apply(thisArg, args);
  };
  if (!construct) construct = function construct2(Func) {
    for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) args[_key2 - 1] = arguments[_key2];
    return new Func(...args);
  };
  var arrayForEach = unapply(Array.prototype.forEach);
  var arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
  var arrayPop = unapply(Array.prototype.pop);
  var arrayPush = unapply(Array.prototype.push);
  var arraySlice = unapply(Array.prototype.slice);
  var arraySplice = unapply(Array.prototype.splice);
  var arrayIsArray = Array.isArray;
  var setCreate = unconstruct(Set);
  var setAdd = unapply(Set.prototype.add);
  var setHas = unapply(Set.prototype.has);
  var setDelete = unapply(Set.prototype.delete);
  var mapCreate = unconstruct(Map);
  var mapGet = unapply(Map.prototype.get);
  var mapSet = unapply(Map.prototype.set);
  var stringToLowerCase = unapply(String.prototype.toLowerCase);
  var stringToString = unapply(String.prototype.toString);
  var stringMatch = unapply(String.prototype.match);
  var stringReplace = unapply(String.prototype.replace);
  var stringIndexOf = unapply(String.prototype.indexOf);
  var stringTrim = unapply(String.prototype.trim);
  var numberToString = unapply(Number.prototype.toString);
  var booleanToString = unapply(Boolean.prototype.toString);
  var bigintToString = typeof BigInt === "undefined" ? null : unapply(BigInt.prototype.toString);
  var symbolToString = typeof Symbol === "undefined" ? null : unapply(Symbol.prototype.toString);
  var objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
  var objectToString = unapply(Object.prototype.toString);
  var regExpTestRaw = RegExp.prototype.test;
  var regExpTest = function regExpTest2(regExp, value2) {
    if (regExp instanceof RegExp) regExp.lastIndex = 0;
    return apply(regExpTestRaw, regExp, [value2]);
  };
  var typeErrorCreate = unconstruct(TypeError);
  function unapply(func) {
    return function(thisArg) {
      for (var _len3 = arguments.length, args = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) args[_key3 - 1] = arguments[_key3];
      return apply(func, thisArg, args);
    };
  }
  function unconstruct(Func) {
    return function() {
      for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) args[_key4] = arguments[_key4];
      return construct(Func, args);
    };
  }
  function addToSet(set, array) {
    let transformCaseFunc = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : stringToLowerCase;
    if (setPrototypeOf) setPrototypeOf(set, null);
    if (!arrayIsArray(array)) return set;
    let l = array.length;
    while (l--) {
      let element = array[l];
      if (typeof element === "string") {
        const lcElement = transformCaseFunc(element);
        if (lcElement !== element) {
          if (!isFrozen(array)) array[l] = lcElement;
          element = lcElement;
        }
      }
      set[element] = true;
    }
    return set;
  }
  function cleanArray(array) {
    for (let index2 = 0; index2 < array.length; index2++) if (!objectHasOwnProperty(array, index2)) array[index2] = null;
    return array;
  }
  function clone(object) {
    const newObject = create(null);
    for (const _ref2 of entries(object)) {
      var _ref3 = _slicedToArray(_ref2, 2);
      const property = _ref3[0];
      const value2 = _ref3[1];
      if (objectHasOwnProperty(object, property)) {
        if (arrayIsArray(value2)) newObject[property] = cleanArray(value2);
        else if (value2 && typeof value2 === "object" && value2.constructor === Object) newObject[property] = clone(value2);
        else newObject[property] = value2;
      }
    }
    return newObject;
  }
  function cloneSet(set) {
    const newSet = create(null);
    const keys = objectKeys(set);
    let l = keys.length;
    while (l--) newSet[keys[l]] = set[keys[l]];
    return newSet;
  }
  function stringifyValue(value2) {
    switch (typeof value2) {
      case "string":
        return value2;
      case "number":
        return numberToString(value2);
      case "boolean":
        return booleanToString(value2);
      case "bigint":
        return bigintToString ? bigintToString(value2) : "0";
      case "symbol":
        return symbolToString ? symbolToString(value2) : "Symbol()";
      case "undefined":
        return objectToString(value2);
      case "function":
      case "object": {
        if (value2 === null) return objectToString(value2);
        const valueAsRecord = value2;
        const valueToString = lookupGetter(valueAsRecord, "toString");
        if (typeof valueToString === "function") {
          const stringified = valueToString(valueAsRecord);
          return typeof stringified === "string" ? stringified : objectToString(stringified);
        }
        return objectToString(value2);
      }
      default:
        return objectToString(value2);
    }
  }
  function lookupGetter(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) {
        if (desc.get) return unapply(desc.get);
        if (typeof desc.value === "function") return unapply(desc.value);
      }
      object = getPrototypeOf(object);
    }
    function fallbackValue() {
      return null;
    }
    return fallbackValue;
  }
  function lookupAccessor(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) return desc.get ? unapply(desc.get) : null;
      object = getPrototypeOf(object);
    }
    return null;
  }
  function isRegex(value2) {
    if (!value2) return false;
    try {
      regExpTest(value2, "");
      return true;
    } catch (_unused) {
      return false;
    }
  }
  var html$1 = freeze([
    "a",
    "abbr",
    "acronym",
    "address",
    "area",
    "article",
    "aside",
    "audio",
    "b",
    "bdi",
    "bdo",
    "big",
    "blink",
    "blockquote",
    "body",
    "br",
    "button",
    "canvas",
    "caption",
    "center",
    "cite",
    "code",
    "col",
    "colgroup",
    "content",
    "data",
    "datalist",
    "dd",
    "decorator",
    "del",
    "details",
    "dfn",
    "dialog",
    "dir",
    "div",
    "dl",
    "dt",
    "element",
    "em",
    "fieldset",
    "figcaption",
    "figure",
    "font",
    "footer",
    "form",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "header",
    "hgroup",
    "hr",
    "html",
    "i",
    "img",
    "input",
    "ins",
    "kbd",
    "label",
    "legend",
    "li",
    "main",
    "map",
    "mark",
    "marquee",
    "menu",
    "menuitem",
    "meter",
    "nav",
    "nobr",
    "ol",
    "optgroup",
    "option",
    "output",
    "p",
    "picture",
    "pre",
    "progress",
    "q",
    "rp",
    "rt",
    "ruby",
    "s",
    "samp",
    "search",
    "section",
    "select",
    "shadow",
    "slot",
    "small",
    "source",
    "spacer",
    "span",
    "strike",
    "strong",
    "style",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "template",
    "textarea",
    "tfoot",
    "th",
    "thead",
    "time",
    "tr",
    "track",
    "tt",
    "u",
    "ul",
    "var",
    "video",
    "wbr"
  ]);
  var svg$1 = freeze([
    "svg",
    "a",
    "altglyph",
    "altglyphdef",
    "altglyphitem",
    "animatecolor",
    "animatemotion",
    "animatetransform",
    "circle",
    "clippath",
    "defs",
    "desc",
    "ellipse",
    "filter",
    "font",
    "g",
    "glyph",
    "glyphref",
    "hkern",
    "image",
    "line",
    "lineargradient",
    "marker",
    "mask",
    "metadata",
    "mpath",
    "path",
    "pattern",
    "polygon",
    "polyline",
    "radialgradient",
    "rect",
    "stop",
    "style",
    "switch",
    "symbol",
    "text",
    "textpath",
    "title",
    "tref",
    "tspan",
    "view",
    "vkern"
  ]);
  var svgFilters = freeze([
    "feBlend",
    "feColorMatrix",
    "feComponentTransfer",
    "feComposite",
    "feConvolveMatrix",
    "feDiffuseLighting",
    "feDisplacementMap",
    "feDistantLight",
    "feDropShadow",
    "feFlood",
    "feFuncA",
    "feFuncB",
    "feFuncG",
    "feFuncR",
    "feGaussianBlur",
    "feImage",
    "feMerge",
    "feMergeNode",
    "feMorphology",
    "feOffset",
    "fePointLight",
    "feSpecularLighting",
    "feSpotLight",
    "feTile",
    "feTurbulence"
  ]);
  var svgDisallowed = freeze([
    "animate",
    "color-profile",
    "cursor",
    "discard",
    "font-face",
    "font-face-format",
    "font-face-name",
    "font-face-src",
    "font-face-uri",
    "foreignobject",
    "hatch",
    "hatchpath",
    "mesh",
    "meshgradient",
    "meshpatch",
    "meshrow",
    "missing-glyph",
    "script",
    "set",
    "solidcolor",
    "unknown",
    "use"
  ]);
  var mathMl$1 = freeze([
    "math",
    "menclose",
    "merror",
    "mfenced",
    "mfrac",
    "mglyph",
    "mi",
    "mlabeledtr",
    "mmultiscripts",
    "mn",
    "mo",
    "mover",
    "mpadded",
    "mphantom",
    "mroot",
    "mrow",
    "ms",
    "mspace",
    "msqrt",
    "mstyle",
    "msub",
    "msup",
    "msubsup",
    "mtable",
    "mtd",
    "mtext",
    "mtr",
    "munder",
    "munderover",
    "mprescripts"
  ]);
  var mathMlDisallowed = freeze([
    "maction",
    "maligngroup",
    "malignmark",
    "mlongdiv",
    "mscarries",
    "mscarry",
    "msgroup",
    "mstack",
    "msline",
    "msrow",
    "semantics",
    "annotation",
    "annotation-xml",
    "mprescripts",
    "none"
  ]);
  var text = freeze(["#text"]);
  var html = freeze([
    "accept",
    "action",
    "align",
    "alt",
    "autocapitalize",
    "autocomplete",
    "autopictureinpicture",
    "autoplay",
    "background",
    "bgcolor",
    "border",
    "capture",
    "cellpadding",
    "cellspacing",
    "checked",
    "cite",
    "class",
    "clear",
    "color",
    "cols",
    "colspan",
    "command",
    "commandfor",
    "controls",
    "controlslist",
    "coords",
    "crossorigin",
    "datetime",
    "decoding",
    "default",
    "dir",
    "disabled",
    "disablepictureinpicture",
    "disableremoteplayback",
    "download",
    "draggable",
    "enctype",
    "enterkeyhint",
    "exportparts",
    "face",
    "for",
    "headers",
    "height",
    "hidden",
    "high",
    "href",
    "hreflang",
    "id",
    "inert",
    "inputmode",
    "integrity",
    "ismap",
    "kind",
    "label",
    "lang",
    "list",
    "loading",
    "loop",
    "low",
    "max",
    "maxlength",
    "media",
    "method",
    "min",
    "minlength",
    "multiple",
    "muted",
    "name",
    "nonce",
    "noshade",
    "novalidate",
    "nowrap",
    "open",
    "optimum",
    "part",
    "pattern",
    "placeholder",
    "playsinline",
    "popover",
    "popovertarget",
    "popovertargetaction",
    "poster",
    "preload",
    "pubdate",
    "radiogroup",
    "readonly",
    "rel",
    "required",
    "rev",
    "reversed",
    "role",
    "rows",
    "rowspan",
    "spellcheck",
    "scope",
    "selected",
    "shape",
    "size",
    "sizes",
    "slot",
    "span",
    "srclang",
    "start",
    "src",
    "srcset",
    "step",
    "style",
    "summary",
    "tabindex",
    "title",
    "translate",
    "type",
    "usemap",
    "valign",
    "value",
    "width",
    "wrap",
    "xmlns"
  ]);
  var svg = freeze([
    "accent-height",
    "accumulate",
    "additive",
    "alignment-baseline",
    "amplitude",
    "ascent",
    "attributename",
    "attributetype",
    "azimuth",
    "basefrequency",
    "baseline-shift",
    "begin",
    "bias",
    "by",
    "class",
    "clip",
    "clippathunits",
    "clip-path",
    "clip-rule",
    "color",
    "color-interpolation",
    "color-interpolation-filters",
    "color-profile",
    "color-rendering",
    "cx",
    "cy",
    "d",
    "dx",
    "dy",
    "diffuseconstant",
    "direction",
    "display",
    "divisor",
    "dominant-baseline",
    "dur",
    "edgemode",
    "elevation",
    "end",
    "exponent",
    "fill",
    "fill-opacity",
    "fill-rule",
    "filter",
    "filterunits",
    "flood-color",
    "flood-opacity",
    "font-family",
    "font-size",
    "font-size-adjust",
    "font-stretch",
    "font-style",
    "font-variant",
    "font-weight",
    "fx",
    "fy",
    "g1",
    "g2",
    "glyph-name",
    "glyphref",
    "gradientunits",
    "gradienttransform",
    "height",
    "href",
    "id",
    "image-rendering",
    "in",
    "in2",
    "intercept",
    "k",
    "k1",
    "k2",
    "k3",
    "k4",
    "kerning",
    "keypoints",
    "keysplines",
    "keytimes",
    "lang",
    "lengthadjust",
    "letter-spacing",
    "kernelmatrix",
    "kernelunitlength",
    "lighting-color",
    "local",
    "marker-end",
    "marker-mid",
    "marker-start",
    "markerheight",
    "markerunits",
    "markerwidth",
    "maskcontentunits",
    "maskunits",
    "max",
    "mask",
    "mask-type",
    "media",
    "method",
    "mode",
    "min",
    "name",
    "numoctaves",
    "offset",
    "operator",
    "opacity",
    "order",
    "orient",
    "orientation",
    "origin",
    "overflow",
    "paint-order",
    "path",
    "pathlength",
    "patterncontentunits",
    "patterntransform",
    "patternunits",
    "pointer-events",
    "points",
    "preservealpha",
    "preserveaspectratio",
    "primitiveunits",
    "r",
    "rx",
    "ry",
    "radius",
    "refx",
    "refy",
    "repeatcount",
    "repeatdur",
    "restart",
    "result",
    "rotate",
    "scale",
    "seed",
    "shape-rendering",
    "slope",
    "specularconstant",
    "specularexponent",
    "spreadmethod",
    "startoffset",
    "stddeviation",
    "stitchtiles",
    "stop-color",
    "stop-opacity",
    "stroke-dasharray",
    "stroke-dashoffset",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-miterlimit",
    "stroke-opacity",
    "stroke",
    "stroke-width",
    "style",
    "surfacescale",
    "systemlanguage",
    "tabindex",
    "tablevalues",
    "targetx",
    "targety",
    "transform",
    "transform-origin",
    "text-anchor",
    "text-decoration",
    "text-orientation",
    "text-rendering",
    "textlength",
    "type",
    "u1",
    "u2",
    "unicode",
    "values",
    "vector-effect",
    "viewbox",
    "visibility",
    "version",
    "vert-adv-y",
    "vert-origin-x",
    "vert-origin-y",
    "width",
    "word-spacing",
    "wrap",
    "writing-mode",
    "xchannelselector",
    "ychannelselector",
    "x",
    "x1",
    "x2",
    "xmlns",
    "y",
    "y1",
    "y2",
    "z",
    "zoomandpan"
  ]);
  var mathMl = freeze([
    "accent",
    "accentunder",
    "align",
    "bevelled",
    "close",
    "columnalign",
    "columnlines",
    "columnspacing",
    "columnspan",
    "denomalign",
    "depth",
    "dir",
    "display",
    "displaystyle",
    "encoding",
    "fence",
    "frame",
    "height",
    "href",
    "id",
    "largeop",
    "length",
    "linethickness",
    "lquote",
    "lspace",
    "mathbackground",
    "mathcolor",
    "mathsize",
    "mathvariant",
    "maxsize",
    "minsize",
    "movablelimits",
    "notation",
    "numalign",
    "open",
    "rowalign",
    "rowlines",
    "rowspacing",
    "rowspan",
    "rspace",
    "rquote",
    "scriptlevel",
    "scriptminsize",
    "scriptsizemultiplier",
    "selection",
    "separator",
    "separators",
    "stretchy",
    "subscriptshift",
    "supscriptshift",
    "symmetric",
    "voffset",
    "width",
    "xmlns"
  ]);
  var xml = freeze([
    "xlink:href",
    "xml:id",
    "xlink:title",
    "xml:space",
    "xmlns:xlink"
  ]);
  var MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
  var ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
  var TMPLIT_EXPR = seal(/\${[\w\W]*/g);
  var TMPL_MARKER = seal(/{{|}}|\${|<%|%>/);
  var NON_WHITESPACE = seal(/[^\t\n\f\r ]/);
  var NUL = seal(/\u0000/g);
  var DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);
  var ARIA_ATTR = seal(/^aria-[\-\w]+$/);
  var IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);
  var IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
  var ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);
  var DOCTYPE_NAME = seal(/^html$/i);
  var CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
  var ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
  var COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
  var COMMENT_UNSAFE = seal(/<[/\w]|^-?>|--!?>|<!-$/g);
  var FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
  var SELF_CLOSING_TAG = seal(/\/>/i);
  var ATTR_VALUE_BREAKOUT = seal(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i);
  var LEADING_WHITESPACE = seal(/^[\r\n\t ]+/);
  var NODE_TYPE = {
    element: 1,
    text: 3,
    processingInstruction: 7,
    comment: 8,
    document: 9,
    documentFragment: 11
  };
  var LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, [
    "style",
    "script",
    "xmp",
    "iframe",
    "noembed",
    "noframes",
    "plaintext",
    "noscript"
  ]));
  var ESCAPABLE_TEXT_ELEMENTS = freeze(addToSet({}, ["textarea", "title"]));
  var VOID_ELEMENTS = freeze(addToSet({}, [
    "area",
    "base",
    "basefont",
    "bgsound",
    "br",
    "col",
    "embed",
    "frame",
    "hr",
    "img",
    "input",
    "keygen",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr"
  ]));
  var getGlobal = function getGlobal2() {
    return typeof window === "undefined" ? null : window;
  };
  var _createTrustedTypesPolicy = function _createTrustedTypesPolicy2(trustedTypes, purifyHostElement) {
    if (typeof trustedTypes !== "object" || typeof trustedTypes.createPolicy !== "function") return null;
    let suffix = null;
    const ATTR_NAME = "data-tt-policy-suffix";
    if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) suffix = purifyHostElement.getAttribute(ATTR_NAME);
    const policyName = "dompurify" + (suffix ? "#" + suffix : "");
    try {
      return trustedTypes.createPolicy(policyName, {
        createHTML(html2) {
          return html2;
        },
        createScriptURL(scriptUrl) {
          return scriptUrl;
        }
      });
    } catch (_) {
      console.warn("TrustedTypes policy " + policyName + " could not be created.");
      return null;
    }
  };
  var _createHooksMap = function _createHooksMap2() {
    return {
      afterSanitizeAttributes: [],
      afterSanitizeElements: [],
      afterSanitizeShadowDOM: [],
      beforeSanitizeAttributes: [],
      beforeSanitizeElements: [],
      beforeSanitizeShadowDOM: [],
      uponSanitizeAttribute: [],
      uponSanitizeElement: [],
      uponSanitizeShadowNode: []
    };
  };
  var _resolveSetOption = function _resolveSetOption2(cfg, key, fallback, options) {
    return objectHasOwnProperty(cfg, key) && arrayIsArray(cfg[key]) ? addToSet(options.base ? cloneSet(options.base) : {}, cfg[key], options.transform) : fallback;
  };
  var _resolveObjectOption = function _resolveObjectOption2(cfg, key, fallback) {
    const value2 = objectHasOwnProperty(cfg, key) ? cfg[key] : void 0;
    return value2 && typeof value2 === "object" ? clone(value2) : fallback;
  };
  function createDOMPurify() {
    let window2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : getGlobal();
    const DOMPurify = (root) => createDOMPurify(root);
    DOMPurify.version = "3.5.1";
    DOMPurify.removed = [];
    if (!window2 || !window2.document || window2.document.nodeType !== NODE_TYPE.document || !window2.Element) {
      DOMPurify.isSupported = false;
      return DOMPurify;
    }
    let document2 = window2.document;
    const originalDocument = document2;
    const currentScript = originalDocument.currentScript;
    const HTMLTemplateElement = window2.HTMLTemplateElement, Node = window2.Node, Element = window2.Element, NodeFilter = window2.NodeFilter, DOMParser2 = window2.DOMParser, MutationObserver = window2.MutationObserver, trustedTypes = window2.trustedTypes;
    const ElementPrototype = Element.prototype;
    const remove = lookupGetter(ElementPrototype, "remove");
    const removeChild = lookupGetter(ElementPrototype, "removeChild");
    const removeAttributeNode = lookupGetter(ElementPrototype, "removeAttributeNode");
    const getNextSibling = lookupGetter(ElementPrototype, "nextSibling");
    const getChildNodes = lookupGetter(ElementPrototype, "childNodes");
    const getParentNode = lookupGetter(ElementPrototype, "parentNode");
    const getShadowRoot = lookupGetter(ElementPrototype, "shadowRoot");
    const getAttributes = lookupGetter(ElementPrototype, "attributes");
    const getNodeType = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeType") : null;
    const getNodeName = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeName") : null;
    const getOwnerDocument = Node && Node.prototype ? lookupGetter(Node.prototype, "ownerDocument") : null;
    const _readNodeType = function _readNodeType2(node) {
      return getNodeType ? getNodeType(node) : node.nodeType;
    };
    const _readNodeName = function _readNodeName2(node) {
      return getNodeName ? getNodeName(node) : node.nodeName;
    };
    const getNamespaceURI = lookupAccessor(ElementPrototype, "namespaceURI");
    const _readNamespaceURI = function _readNamespaceURI2(element) {
      return getNamespaceURI ? getNamespaceURI(element) : element.namespaceURI;
    };
    const _readAttributes = function _readAttributes2(node) {
      return _readNodeType(node) === NODE_TYPE.element ? getAttributes(node) : null;
    };
    if (typeof HTMLTemplateElement === "function") {
      const template = document2.createElement("template");
      if (template.content && template.content.ownerDocument) document2 = template.content.ownerDocument;
    }
    let trustedTypesPolicy;
    let emptyHTML = "";
    let defaultTrustedTypesPolicy;
    let defaultTrustedTypesPolicyResolved = false;
    let IN_TRUSTED_TYPES_POLICY = 0;
    const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy2() {
      if (IN_TRUSTED_TYPES_POLICY > 0) throw typeErrorCreate('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.');
    };
    const _createTrustedHTML = function _createTrustedHTML2(html2) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createHTML(html2);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _signOutput = function _signOutput2(html2) {
      return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(html2) : html2;
    };
    const _createTrustedScriptURL = function _createTrustedScriptURL2(scriptUrl) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createScriptURL(scriptUrl);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy2() {
      if (!defaultTrustedTypesPolicyResolved) {
        defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
        defaultTrustedTypesPolicyResolved = true;
      }
      return defaultTrustedTypesPolicy;
    };
    const _document = document2, implementation = _document.implementation, createNodeIterator = _document.createNodeIterator, createDocumentFragment = _document.createDocumentFragment, getElementsByTagName = _document.getElementsByTagName;
    const importNode = originalDocument.importNode;
    let hooks = _createHooksMap();
    DOMPurify.isSupported = typeof entries === "function" && typeof getParentNode === "function" && implementation && implementation.createHTMLDocument !== void 0;
    const MUSTACHE_EXPR$1 = MUSTACHE_EXPR, ERB_EXPR$1 = ERB_EXPR, TMPLIT_EXPR$1 = TMPLIT_EXPR, DATA_ATTR$1 = DATA_ATTR, ARIA_ATTR$1 = ARIA_ATTR, IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA, ATTR_WHITESPACE$1 = ATTR_WHITESPACE, CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
    let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
    let ALLOWED_TAGS = null;
    const DEFAULT_ALLOWED_TAGS = addToSet({}, [
      ...html$1,
      ...svg$1,
      ...svgFilters,
      ...mathMl$1,
      ...text
    ]);
    let ALLOWED_ATTR = null;
    const DEFAULT_ALLOWED_ATTR = addToSet({}, [
      ...html,
      ...svg,
      ...mathMl,
      ...xml
    ]);
    let CUSTOM_ELEMENT_HANDLING = null;
    let FORBID_TAGS = null;
    let FORBID_ATTR = null;
    const EXTRA_ELEMENT_HANDLING = Object.seal(create(null, {
      tagCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      }
    }));
    let ALLOW_ARIA_ATTR = true;
    let ALLOW_DATA_ATTR = true;
    let ALLOW_UNKNOWN_PROTOCOLS = false;
    let ALLOW_SELF_CLOSE_IN_ATTR = true;
    let SAFE_FOR_TEMPLATES = false;
    let SAFE_FOR_XML = true;
    let WHOLE_DOCUMENT = false;
    let SET_CONFIG = false;
    let SET_CONFIG_ALLOWED_TAGS = null;
    let SET_CONFIG_ALLOWED_ATTR = null;
    let FORCE_BODY = false;
    let RETURN_DOM = false;
    let RETURN_DOM_FRAGMENT = false;
    let RETURN_TRUSTED_TYPE = false;
    let SANITIZE_DOM = true;
    let SANITIZE_NAMED_PROPS = false;
    const SANITIZE_NAMED_PROPS_PREFIX = "user-content-";
    let KEEP_CONTENT = true;
    let IN_PLACE = false;
    let IN_PLACE_VISITED = null;
    let IN_PLACE_RETURNS = null;
    let USE_PROFILES = false;
    let FORBID_CONTENTS = null;
    const DEFAULT_FORBID_CONTENTS = addToSet({}, [
      "annotation-xml",
      "audio",
      "colgroup",
      "desc",
      "foreignobject",
      "head",
      "iframe",
      "math",
      "mi",
      "mn",
      "mo",
      "ms",
      "mtext",
      "noembed",
      "noframes",
      "noscript",
      "plaintext",
      "script",
      "selectedcontent",
      "style",
      "svg",
      "template",
      "thead",
      "title",
      "video",
      "xmp"
    ]);
    let DATA_URI_TAGS = null;
    const DEFAULT_DATA_URI_TAGS = addToSet({}, [
      "audio",
      "video",
      "img",
      "source",
      "image",
      "track"
    ]);
    let URI_SAFE_ATTRIBUTES = null;
    const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, [
      "alt",
      "class",
      "for",
      "id",
      "label",
      "name",
      "pattern",
      "placeholder",
      "role",
      "summary",
      "title",
      "value",
      "style",
      "xmlns"
    ]);
    const MATHML_NAMESPACE = "http://www.w3.org/1998/Math/MathML";
    const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
    let NAMESPACE = HTML_NAMESPACE;
    let IS_EMPTY_INPUT = false;
    let ALLOWED_NAMESPACES = null;
    const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [
      MATHML_NAMESPACE,
      SVG_NAMESPACE,
      HTML_NAMESPACE
    ], stringToString);
    const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze(addToSet({}, [
      "mi",
      "mo",
      "mn",
      "ms",
      "mtext"
    ]));
    let MATHML_TEXT_INTEGRATION_POINTS = null;
    const DEFAULT_HTML_INTEGRATION_POINTS = freeze(addToSet({}, ["annotation-xml"]));
    let HTML_INTEGRATION_POINTS = null;
    const DEFAULT_CUSTOM_ELEMENT_HANDLING = freeze(create(null));
    const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, [
      "title",
      "style",
      "font",
      "a",
      "script"
    ]);
    let PARSER_MEDIA_TYPE = null;
    const SUPPORTED_PARSER_MEDIA_TYPES = ["application/xhtml+xml", "text/html"];
    const DEFAULT_PARSER_MEDIA_TYPE = "text/html";
    let transformCaseFunc = null;
    let CONFIG = null;
    let ACTIVE_CONFIG = null;
    const formElement = document2.createElement("form");
    const isRegexOrFunction = function isRegexOrFunction2(testValue) {
      return testValue instanceof RegExp || testValue instanceof Function;
    };
    const _parseConfig = function _parseConfig2() {
      let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      if (!cfg || typeof cfg !== "object") cfg = {};
      cfg = clone(cfg);
      PARSER_MEDIA_TYPE = SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg.PARSER_MEDIA_TYPE;
      transformCaseFunc = PARSER_MEDIA_TYPE === "application/xhtml+xml" ? stringToString : stringToLowerCase;
      ALLOWED_TAGS = _resolveSetOption(cfg, "ALLOWED_TAGS", DEFAULT_ALLOWED_TAGS, { transform: transformCaseFunc });
      ALLOWED_ATTR = _resolveSetOption(cfg, "ALLOWED_ATTR", DEFAULT_ALLOWED_ATTR, { transform: transformCaseFunc });
      ALLOWED_NAMESPACES = _resolveSetOption(cfg, "ALLOWED_NAMESPACES", DEFAULT_ALLOWED_NAMESPACES, { transform: stringToString });
      URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg, "ADD_URI_SAFE_ATTR", DEFAULT_URI_SAFE_ATTRIBUTES, {
        transform: transformCaseFunc,
        base: DEFAULT_URI_SAFE_ATTRIBUTES
      });
      DATA_URI_TAGS = _resolveSetOption(cfg, "ADD_DATA_URI_TAGS", DEFAULT_DATA_URI_TAGS, {
        transform: transformCaseFunc,
        base: DEFAULT_DATA_URI_TAGS
      });
      FORBID_CONTENTS = _resolveSetOption(cfg, "FORBID_CONTENTS", DEFAULT_FORBID_CONTENTS, { transform: transformCaseFunc });
      FORBID_TAGS = _resolveSetOption(cfg, "FORBID_TAGS", create(null), { transform: transformCaseFunc });
      FORBID_ATTR = _resolveSetOption(cfg, "FORBID_ATTR", create(null), { transform: transformCaseFunc });
      USE_PROFILES = objectHasOwnProperty(cfg, "USE_PROFILES") ? cfg.USE_PROFILES && typeof cfg.USE_PROFILES === "object" ? clone(cfg.USE_PROFILES) : cfg.USE_PROFILES : false;
      ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false;
      ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false;
      ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false;
      ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false;
      SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false;
      SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false;
      WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false;
      RETURN_DOM = cfg.RETURN_DOM || false;
      RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false;
      RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false;
      FORCE_BODY = cfg.FORCE_BODY || false;
      SANITIZE_DOM = cfg.SANITIZE_DOM !== false;
      SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false;
      KEEP_CONTENT = cfg.KEEP_CONTENT !== false;
      IN_PLACE = cfg.IN_PLACE || false;
      IS_ALLOWED_URI$1 = isRegex(cfg.ALLOWED_URI_REGEXP) ? cfg.ALLOWED_URI_REGEXP : IS_ALLOWED_URI;
      NAMESPACE = typeof cfg.NAMESPACE === "string" ? cfg.NAMESPACE : HTML_NAMESPACE;
      MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg, "MATHML_TEXT_INTEGRATION_POINTS", DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
      HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg, "HTML_INTEGRATION_POINTS", DEFAULT_HTML_INTEGRATION_POINTS);
      const customElementHandling = _resolveObjectOption(cfg, "CUSTOM_ELEMENT_HANDLING", DEFAULT_CUSTOM_ELEMENT_HANDLING);
      CUSTOM_ELEMENT_HANDLING = create(null);
      if (objectHasOwnProperty(customElementHandling, "tagNameCheck") && isRegexOrFunction(customElementHandling.tagNameCheck)) CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck;
      if (objectHasOwnProperty(customElementHandling, "attributeNameCheck") && isRegexOrFunction(customElementHandling.attributeNameCheck)) CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck;
      if (objectHasOwnProperty(customElementHandling, "allowCustomizedBuiltInElements") && typeof customElementHandling.allowCustomizedBuiltInElements === "boolean") CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements;
      seal(CUSTOM_ELEMENT_HANDLING);
      if (SAFE_FOR_TEMPLATES) ALLOW_DATA_ATTR = false;
      if (RETURN_DOM_FRAGMENT) RETURN_DOM = true;
      if (USE_PROFILES) {
        if ((objectHasOwnProperty(cfg, "ALLOWED_TAGS") || objectHasOwnProperty(cfg, "ALLOWED_ATTR")) && typeof console !== "undefined" && typeof console.warn === "function") console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together.");
        ALLOWED_TAGS = addToSet({}, text);
        ALLOWED_ATTR = create(null);
        if (USE_PROFILES.html === true) {
          addToSet(ALLOWED_TAGS, html$1);
          addToSet(ALLOWED_ATTR, html);
        }
        if (USE_PROFILES.svg === true) {
          addToSet(ALLOWED_TAGS, svg$1);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.svgFilters === true) {
          addToSet(ALLOWED_TAGS, svgFilters);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.mathMl === true) {
          addToSet(ALLOWED_TAGS, mathMl$1);
          addToSet(ALLOWED_ATTR, mathMl);
          addToSet(ALLOWED_ATTR, xml);
        }
      }
      EXTRA_ELEMENT_HANDLING.tagCheck = null;
      EXTRA_ELEMENT_HANDLING.attributeCheck = null;
      if (objectHasOwnProperty(cfg, "ADD_TAGS")) {
        if (typeof cfg.ADD_TAGS === "function") EXTRA_ELEMENT_HANDLING.tagCheck = cfg.ADD_TAGS;
        else if (arrayIsArray(cfg.ADD_TAGS)) {
          if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) ALLOWED_TAGS = cloneSet(ALLOWED_TAGS);
          addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, "ADD_ATTR")) {
        if (typeof cfg.ADD_ATTR === "function") EXTRA_ELEMENT_HANDLING.attributeCheck = cfg.ADD_ATTR;
        else if (arrayIsArray(cfg.ADD_ATTR)) {
          if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) ALLOWED_ATTR = cloneSet(ALLOWED_ATTR);
          addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, "ADD_FORBID_CONTENTS") && arrayIsArray(cfg.ADD_FORBID_CONTENTS)) {
        if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) FORBID_CONTENTS = cloneSet(FORBID_CONTENTS);
        addToSet(FORBID_CONTENTS, cfg.ADD_FORBID_CONTENTS, transformCaseFunc);
      }
      if (KEEP_CONTENT) ALLOWED_TAGS["#text"] = true;
      if (WHOLE_DOCUMENT) addToSet(ALLOWED_TAGS, [
        "html",
        "head",
        "body"
      ]);
      if (ALLOWED_TAGS.table) {
        ALLOWED_TAGS.tbody = true;
        delete FORBID_TAGS.tbody;
      }
      if (cfg.TRUSTED_TYPES_POLICY) {
        if (typeof cfg.TRUSTED_TYPES_POLICY.createHTML !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
        if (typeof cfg.TRUSTED_TYPES_POLICY.createScriptURL !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
        const previousTrustedTypesPolicy = trustedTypesPolicy;
        trustedTypesPolicy = cfg.TRUSTED_TYPES_POLICY;
        try {
          emptyHTML = _createTrustedHTML("");
        } catch (error) {
          trustedTypesPolicy = previousTrustedTypesPolicy;
          throw error;
        }
      } else if (cfg.TRUSTED_TYPES_POLICY === null) {
        trustedTypesPolicy = void 0;
        emptyHTML = "";
      } else {
        if (trustedTypesPolicy === void 0) trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
        if (trustedTypesPolicy && typeof emptyHTML === "string") emptyHTML = _createTrustedHTML("");
      }
      CONFIG = freeze(cfg);
    };
    const ALL_SVG_TAGS = addToSet({}, [
      ...svg$1,
      ...svgFilters,
      ...svgDisallowed
    ]);
    const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
    const _checkSvgNamespace = function _checkSvgNamespace2(tagName, parentNamespace, parentTagName) {
      if (parentNamespace === HTML_NAMESPACE) return tagName === "svg";
      if (parentNamespace === MATHML_NAMESPACE) return tagName === "svg" && (parentTagName === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
      return Boolean(ALL_SVG_TAGS[tagName]);
    };
    const _checkMathMlNamespace = function _checkMathMlNamespace2(tagName, parentNamespace, parentTagName) {
      if (parentNamespace === HTML_NAMESPACE) return tagName === "math";
      if (parentNamespace === SVG_NAMESPACE) return tagName === "math" && HTML_INTEGRATION_POINTS[parentTagName];
      return Boolean(ALL_MATHML_TAGS[tagName]);
    };
    const _checkHtmlNamespace = function _checkHtmlNamespace2(tagName, parentNamespace, parentTagName) {
      if (parentNamespace === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) return false;
      if (parentNamespace === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) return false;
      return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
    };
    const _checkValidNamespace = function _checkValidNamespace2(element) {
      const elementNamespace = _readNamespaceURI(element);
      const tagName = stringToLowerCase(_readNodeName(element));
      const parentNode = getParentNode(element);
      let parentNamespace = NAMESPACE;
      let parentTagName = "template";
      if (parentNode && _readNodeType(parentNode) === NODE_TYPE.element) {
        parentNamespace = _readNamespaceURI(parentNode);
        parentTagName = stringToLowerCase(_readNodeName(parentNode));
      }
      if (!ALLOWED_NAMESPACES[elementNamespace]) return false;
      if (elementNamespace === SVG_NAMESPACE) return _checkSvgNamespace(tagName, parentNamespace, parentTagName);
      if (elementNamespace === MATHML_NAMESPACE) return _checkMathMlNamespace(tagName, parentNamespace, parentTagName);
      if (elementNamespace === HTML_NAMESPACE) return _checkHtmlNamespace(tagName, parentNamespace, parentTagName);
      return PARSER_MEDIA_TYPE === "application/xhtml+xml";
    };
    const _forceRemove = function _forceRemove2(node) {
      arrayPush(DOMPurify.removed, { element: node });
      _unmarkVisited(node);
      try {
        getParentNode(node).removeChild(node);
      } catch (_) {
        remove(node);
        if (!getParentNode(node)) throw typeErrorCreate("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
      }
    };
    const _stripAttributeNode = function _stripAttributeNode2(element, attribute, name) {
      try {
        removeAttributeNode(element, attribute);
      } catch (_) {
        try {
          element.removeAttribute(name);
        } catch (_2) {
        }
      }
    };
    const _neutralizeRoot = function _neutralizeRoot2(root) {
      _neutralizeSubtree(root);
      const childNodes = getChildNodes(root);
      if (childNodes) arrayForEach(arraySlice(childNodes), (child) => {
        try {
          removeChild(root, child);
        } catch (_) {
        }
      });
      if (_readNodeType(root) === NODE_TYPE.element) _stripAttributes(root, false);
    };
    const _removeAttribute = function _removeAttribute2(name, element, attr) {
      if (!attr) try {
        attr = element.getAttributeNode(name);
      } catch (_) {
        attr = null;
      }
      arrayPush(DOMPurify.removed, {
        attribute: attr || null,
        from: element
      });
      if (attr) _stripAttributeNode(element, attr, name);
      else try {
        element.removeAttribute(name);
      } catch (_) {
      }
      if (name === "is") {
        if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
          _forceRemove(element);
        } catch (_) {
        }
        else try {
          element.setAttribute(name, "");
        } catch (_) {
        }
      }
    };
    const _stripAttributes = function _stripAttributes2(element, keepAllowed) {
      const attributes = getAttributes(element);
      if (!attributes) return;
      for (let i = attributes.length - 1; i >= 0; --i) {
        const attribute = attributes[i];
        const name = attribute && attribute.name;
        if (typeof name === "string" && !(keepAllowed && ALLOWED_ATTR[transformCaseFunc(name)])) _stripAttributeNode(element, attribute, name);
      }
    };
    const _walkTree = function _walkTree2(root, visit) {
      let intoShadow = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : false;
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        if (visit(node) === false) continue;
        if (intoShadow && _readNodeType(node) === NODE_TYPE.element) {
          const shadowRoot = getShadowRoot(node);
          if (_isDocumentFragment(shadowRoot)) stack.push(shadowRoot);
        }
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
      }
    };
    const _neutralizeSubtree = function _neutralizeSubtree2(root) {
      _walkTree(root, (node) => {
        if (_readNodeType(node) === NODE_TYPE.element) _stripAttributes(node, true);
      });
    };
    const _collectLiveNodes = function _collectLiveNodes2(root) {
      const nodes = [];
      _walkTree(root, (node) => {
        nodes.push(node);
      }, true);
      return nodes;
    };
    const _observeMirrorTargets = function _observeMirrorTargets2(before) {
      let observer = null;
      if (!MutationObserver) return observer;
      arrayForEach(before, (node) => {
        if (_readNodeType(node) === NODE_TYPE.element && transformCaseFunc(_readNodeName(node)) === "selectedcontent") {
          observer = observer || new MutationObserver(() => void 0);
          observer.observe(node, { childList: true });
        }
      });
      return observer;
    };
    const _neutralizeMirrorCopies = function _neutralizeMirrorCopies2(observer) {
      arrayForEach(observer.takeRecords(), (record) => {
        arrayForEach(record.addedNodes, _neutralizeSubtree);
        arrayForEach(record.removedNodes, _neutralizeSubtree);
      });
      observer.disconnect();
    };
    const _neutralizeEscapedElements = function _neutralizeEscapedElements2(root, before) {
      const reachable = setCreate();
      arrayForEach(_collectLiveNodes(root), (node) => {
        if (_readNodeType(node) === NODE_TYPE.element) setAdd(reachable, node);
      });
      arrayForEach(before, (node) => {
        if (_readNodeType(node) === NODE_TYPE.element && !setHas(reachable, node)) _stripAttributes(node, true);
      });
    };
    const _neutralizeDiscarded = function _neutralizeDiscarded2(root, before) {
      let rootRemoved = false;
      arrayForEach(DOMPurify.removed, (entry) => {
        if (entry.element) {
          rootRemoved = rootRemoved || entry.element === root;
          _neutralizeSubtree(entry.element);
        }
      });
      _neutralizeEscapedElements(root, before);
      return rootRemoved;
    };
    const _failClosed = function _failClosed2(root, before) {
      _neutralizeRoot(root);
      _neutralizeDiscarded(root, before);
    };
    const MAX_UNVISITED_ROUNDS = 8;
    const _sanitizeUnvisitedNodes = function _sanitizeUnvisitedNodes2(root, before) {
      const visited = IN_PLACE_VISITED;
      let original = null;
      const getOriginal = () => {
        if (!original) {
          original = setCreate();
          arrayForEach(before, (beforeNode) => {
            setAdd(original, beforeNode);
          });
        }
        return original;
      };
      for (let round = 0; ; round++) {
        const live = _collectLiveNodes(root);
        const containers = [root];
        let pending = false;
        arrayForEach(live, (node) => {
          if (_readNodeType(node) === NODE_TYPE.documentFragment) arrayPush(containers, node);
          else if (!pending && !setHas(visited, node)) pending = setHas(getOriginal(), node);
        });
        if (!pending) return;
        if (round >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate("the tree kept changing during in-place sanitization; refusing to return it");
        arrayForEach(containers, (container, index2) => {
          _sanitizeUnvisitedIn(container, index2 > 0, root, getOriginal());
        });
      }
    };
    const _sanitizeUnvisitedIn = function _sanitizeUnvisitedIn2(container, inShadow, root, original) {
      const iterator = _createNodeIterator(container);
      let node;
      while (node = iterator.nextNode()) {
        if (!setHas(original, node) || setHas(IN_PLACE_VISITED, node)) continue;
        if (inShadow) _executeHooks(hooks.uponSanitizeShadowNode, node, null);
        _sanitizeNode(node, root);
      }
    };
    const _markVisited = function _markVisited2(node) {
      if (!IN_PLACE_VISITED) return;
      setAdd(IN_PLACE_VISITED, node);
      const returns = mapGet(IN_PLACE_RETURNS, node);
      if (returns === void 0) return;
      if (returns >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate("the tree kept changing during in-place sanitization; refusing to return it");
      mapSet(IN_PLACE_RETURNS, node, returns + 1);
    };
    const _unmarkVisited = function _unmarkVisited2(node) {
      if (!IN_PLACE_VISITED) return;
      setDelete(IN_PLACE_VISITED, node);
      if (mapGet(IN_PLACE_RETURNS, node) === void 0) mapSet(IN_PLACE_RETURNS, node, 0);
    };
    const _isPatchLinkageAttribute = function _isPatchLinkageAttribute2(lcName, lcTag) {
      if (!SAFE_FOR_XML) return false;
      if (lcName === "patchsrc") return true;
      return lcName === "for" && lcTag !== "label" && lcTag !== "output";
    };
    const _neutralizePatchLinkage = function _neutralizePatchLinkage2(root) {
      if (!SAFE_FOR_XML) return;
      _walkTree(root, (node) => {
        const nodeType = _readNodeType(node);
        if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
          try {
            remove(node);
          } catch (_) {
          }
          return false;
        }
        if (nodeType === NODE_TYPE.element) {
          const element = node;
          const lcTag = transformCaseFunc(_readNodeName(node));
          try {
            if (element.hasAttribute && element.hasAttribute("patchsrc")) element.removeAttribute("patchsrc");
            if (element.hasAttribute && element.hasAttribute("for") && _isPatchLinkageAttribute("for", lcTag)) element.removeAttribute("for");
          } catch (_) {
          }
        }
        return true;
      });
    };
    const _initDocument = function _initDocument2(dirty) {
      let doc = null;
      let leadingWhitespace = null;
      if (FORCE_BODY) dirty = "<remove></remove>" + dirty;
      else {
        const matches = stringMatch(dirty, LEADING_WHITESPACE);
        leadingWhitespace = matches && matches[0];
      }
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && NAMESPACE === HTML_NAMESPACE) dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + "</body></html>";
      const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
      if (NAMESPACE === HTML_NAMESPACE) try {
        doc = new DOMParser2().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
      } catch (_) {
      }
      if (!doc || !doc.documentElement) {
        doc = implementation.createDocument(NAMESPACE, "template", null);
        try {
          doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
        } catch (_) {
        }
      }
      const body = doc.body || doc.documentElement;
      if (dirty && leadingWhitespace) body.insertBefore(document2.createTextNode(leadingWhitespace), body.childNodes[0] || null);
      if (NAMESPACE === HTML_NAMESPACE) return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? "html" : "body")[0];
      return WHOLE_DOCUMENT ? doc.documentElement : body;
    };
    const _createNodeIterator = function _createNodeIterator2(root) {
      let characterDataOnly = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : false;
      const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
      return createNodeIterator.call(doc || root, root, (characterDataOnly ? 0 : NodeFilter.SHOW_ELEMENT) | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
    };
    const _stripTemplateExpressions = function _stripTemplateExpressions2(value2) {
      value2 = stringReplace(value2, MUSTACHE_EXPR$1, " ");
      value2 = stringReplace(value2, ERB_EXPR$1, " ");
      value2 = stringReplace(value2, TMPLIT_EXPR$1, " ");
      return value2;
    };
    const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
      var _node$querySelectorAl;
      _scrubOwnCharacterData(node);
      const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, "template");
      if (templates) arrayForEach(templates, (tmpl) => {
        if (_isDocumentFragment(tmpl.content)) _scrubTemplateExpressions2(tmpl.content);
      });
    };
    const TABLE_STRUCTURE = "table,tbody,thead,tfoot,tr,colgroup";
    const TABLE_CONTENT = addToSet({}, [
      "caption",
      "colgroup",
      "col",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "td",
      "th",
      "style",
      "script",
      "template"
    ]);
    const _fosterTableContent = function _fosterTableContent2(root) {
      var _root$querySelectorAl;
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml") return;
      const structures = (_root$querySelectorAl = root.querySelectorAll) === null || _root$querySelectorAl === void 0 ? void 0 : _root$querySelectorAl.call(root, TABLE_STRUCTURE);
      if (!structures || structures.length === 0) return;
      arrayForEach(structures, (structure) => {
        arrayForEach(arraySlice(getChildNodes(structure)), (child) => {
          const nodeType = _readNodeType(child);
          if (!(nodeType === NODE_TYPE.text ? regExpTest(NON_WHITESPACE, child.data) : nodeType === NODE_TYPE.element && !TABLE_CONTENT[stringToLowerCase(_readNodeName(child))])) return;
          let table = structure;
          while (table && stringToLowerCase(_readNodeName(table)) !== "table") table = table === root ? null : getParentNode(table);
          const tableParent = table && table !== root ? getParentNode(table) : null;
          if (tableParent) try {
            tableParent.insertBefore(child, table);
          } catch (_) {
          }
        });
      });
    };
    const _scrubOwnCharacterData = function _scrubOwnCharacterData2(node) {
      _fosterTableContent(node);
      node.normalize();
      const walker = _createNodeIterator(node, true);
      let previousText = null;
      let currentNode = walker.nextNode();
      while (currentNode) {
        let data2 = currentNode.data;
        if (regExpTest(NUL, data2)) {
          data2 = stringReplace(data2, NUL, "");
          currentNode.data = data2;
        }
        if (regExpTest(TMPL_MARKER, data2)) {
          data2 = _stripTemplateExpressions(data2);
          currentNode.data = data2;
        }
        if (data2 && _readNodeType(currentNode) === NODE_TYPE.text) {
          if (previousText) {
            const tail = previousText.data;
            const boundary = tail[tail.length - 1] + data2[0];
            if (regExpTest(TMPL_MARKER, boundary)) previousText.data = _stripTemplateExpressions(tail + data2[0]);
          }
          previousText = currentNode;
        }
        currentNode = walker.nextNode();
      }
    };
    const _isClobbered = function _isClobbered2(element) {
      const realTagName = getNodeName ? getNodeName(element) : null;
      if (typeof realTagName !== "string") return false;
      if (transformCaseFunc(realTagName) !== "form") return false;
      return typeof element.nodeName !== "string" || typeof element.textContent !== "string" || typeof element.removeChild !== "function" || element.attributes !== getAttributes(element) || typeof element.removeAttribute !== "function" || typeof element.removeAttributeNode !== "function" || typeof element.getAttributeNode !== "function" || typeof element.setAttribute !== "function" || typeof element.namespaceURI !== "string" || typeof element.insertBefore !== "function" || typeof element.hasChildNodes !== "function" || element.nodeType !== getNodeType(element) || element.childNodes !== getChildNodes(element);
    };
    const _nodeTypeOf = function _nodeTypeOf2(value2) {
      if (!getNodeType || typeof value2 !== "object" || value2 === null) return null;
      try {
        const nodeType = getNodeType(value2);
        return typeof nodeType === "number" ? nodeType : null;
      } catch (_) {
        return null;
      }
    };
    const _isDocumentFragment = function _isDocumentFragment2(value2) {
      return _nodeTypeOf(value2) === NODE_TYPE.documentFragment;
    };
    const _isNode = function _isNode2(value2) {
      return _nodeTypeOf(value2) !== null;
    };
    function _executeHooks(hooks2, currentNode, data2) {
      if (hooks2.length === 0) return;
      arrayForEach(hooks2, (hook) => {
        hook.call(DOMPurify, currentNode, data2, CONFIG);
      });
    }
    const _isMalformedElement = function _isMalformedElement2(currentNode, tagName) {
      const isVoid = Boolean(VOID_ELEMENTS[tagName]);
      const literal = Boolean(LITERAL_TEXT_ELEMENTS[tagName]);
      if (!isVoid && !literal && !ESCAPABLE_TEXT_ELEMENTS[tagName]) return false;
      if (_readNamespaceURI(currentNode) !== HTML_NAMESPACE) return false;
      if (isVoid) return currentNode.hasChildNodes();
      if (_isNode(currentNode.firstElementChild)) return true;
      return literal && typeof currentNode.textContent === "string" && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent);
    };
    const _isUnsafeNode = function _isUnsafeNode2(currentNode, tagName, nodeType, root) {
      if (SAFE_FOR_XML && nodeType === NODE_TYPE.element && !(tagName === "body" && getParentNode(currentNode) === root) && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) return true;
      if (SAFE_FOR_XML && nodeType === NODE_TYPE.element && _isMalformedElement(currentNode, tagName)) return true;
      if (nodeType === NODE_TYPE.processingInstruction) return true;
      if (SAFE_FOR_XML && nodeType === NODE_TYPE.comment && regExpTest(COMMENT_UNSAFE, currentNode.data)) return true;
      return false;
    };
    const _matchesNameCheck = function _matchesNameCheck2(check, name) {
      if (check instanceof RegExp) return regExpTest(check, name);
      if (check instanceof Function) {
        for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
        return Boolean(check(name, ...args));
      }
      return false;
    };
    const _sanitizeDisallowedNode = function _sanitizeDisallowedNode2(currentNode, tagName, root) {
      if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
      if (KEEP_CONTENT && !FORBID_CONTENTS[tagName] && !FORBID_CONTENTS[stringToLowerCase(tagName)]) {
        const parentNode = getParentNode(currentNode);
        const childNodes = getChildNodes(currentNode);
        if (childNodes && parentNode && currentNode !== root) {
          const childCount = childNodes.length;
          for (let i = childCount - 1; i >= 0; --i) parentNode.insertBefore(childNodes[i], getNextSibling(currentNode));
        }
      }
      _forceRemove(currentNode);
      return true;
    };
    const _forkSharedAllowlist = function _forkSharedAllowlist2(hookList, set, defaultSet, setConfigSet) {
      if (hookList.length === 0) return set;
      return set === defaultSet || set === setConfigSet ? cloneSet(set) : set;
    };
    const _handleHookDetachedNode = function _handleHookDetachedNode2(currentNode, root) {
      if (currentNode === root || getParentNode(currentNode) !== null) return false;
      if (IN_PLACE) _neutralizeSubtree(currentNode);
      _unmarkVisited(currentNode);
      return true;
    };
    const _sanitizeElements = function _sanitizeElements2(currentNode, root) {
      _markVisited(currentNode);
      _executeHooks(hooks.beforeSanitizeElements, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isClobbered(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      const tagName = transformCaseFunc(_readNodeName(currentNode));
      const nodeType = _readNodeType(currentNode);
      ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
      _executeHooks(hooks.uponSanitizeElement, currentNode, {
        tagName,
        allowedTags: ALLOWED_TAGS
      });
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isUnsafeNode(currentNode, tagName, nodeType, root)) {
        _forceRemove(currentNode);
        return true;
      }
      if ((FORBID_TAGS[tagName] || !(EXTRA_ELEMENT_HANDLING.tagCheck instanceof Function && EXTRA_ELEMENT_HANDLING.tagCheck(tagName)) && !ALLOWED_TAGS[tagName]) && _sanitizeDisallowedNode(currentNode, tagName, root)) return true;
      if (nodeType === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      if ((tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
        _forceRemove(currentNode);
        return true;
      }
      if (SAFE_FOR_TEMPLATES && nodeType === NODE_TYPE.text) {
        const text2 = currentNode.textContent;
        const content = _stripTemplateExpressions(text2);
        if (text2 !== content) {
          arrayPush(DOMPurify.removed, { element: currentNode.cloneNode() });
          currentNode.textContent = content;
        }
      }
      _executeHooks(hooks.afterSanitizeElements, currentNode, null);
      return _handleHookDetachedNode(currentNode, root);
    };
    const _isValidAttribute = function _isValidAttribute2(lcTag, lcName, value2) {
      if (FORBID_ATTR[lcName]) return false;
      if (_isPatchLinkageAttribute(lcName, lcTag)) return false;
      if (SANITIZE_DOM && (lcName === "id" || lcName === "name") && (value2 in document2 || value2 in formElement)) return false;
      const nameIsPermitted = ALLOWED_ATTR[lcName] || EXTRA_ELEMENT_HANDLING.attributeCheck instanceof Function && EXTRA_ELEMENT_HANDLING.attributeCheck(lcName, lcTag);
      if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) return true;
      if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) return true;
      if (!nameIsPermitted) return _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) || lcName === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value2);
      if (URI_SAFE_ATTRIBUTES[lcName]) return true;
      const compactValue = stringReplace(value2, ATTR_WHITESPACE$1, "");
      if (regExpTest(IS_ALLOWED_URI$1, compactValue)) return true;
      if ((lcName === "src" || lcName === "xlink:href" || lcName === "href") && lcTag !== "script" && stringIndexOf(value2, "data:") === 0 && DATA_URI_TAGS[lcTag]) return true;
      if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, compactValue)) return true;
      return !value2;
    };
    const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, [
      "annotation-xml",
      "color-profile",
      "font-face",
      "font-face-format",
      "font-face-name",
      "font-face-src",
      "font-face-uri",
      "missing-glyph"
    ]);
    const _isBasicCustomElement = function _isBasicCustomElement2(tagName) {
      return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
    };
    const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute2(lcTag, lcName, namespaceURI, value2) {
      if (trustedTypesPolicy && typeof trustedTypes === "object" && typeof trustedTypes.getAttributeType === "function" && !namespaceURI) switch (trustedTypes.getAttributeType(lcTag, lcName)) {
        case "TrustedHTML":
          return _createTrustedHTML(value2);
        case "TrustedScriptURL":
          return _createTrustedScriptURL(value2);
      }
      return value2;
    };
    const _setAttributeValue = function _setAttributeValue2(currentNode, name, namespaceURI, value2) {
      try {
        if (namespaceURI) currentNode.setAttributeNS(namespaceURI, name, value2);
        else currentNode.setAttribute(name, value2);
        if (_isClobbered(currentNode)) {
          _forceRemove(currentNode);
          return false;
        }
        return true;
      } catch (_) {
        _removeAttribute(name, currentNode);
        return false;
      }
    };
    const _isUnsafeAttributeValue = function _isUnsafeAttributeValue2(name, value2) {
      if (SAFE_FOR_XML && regExpTest(ATTR_VALUE_BREAKOUT, value2)) return true;
      return stringToLowerCase(name) === "attributename" && stringIndexOf(value2, "href") !== -1;
    };
    const _sanitizeAttributes = function _sanitizeAttributes2(currentNode, root) {
      _executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return;
      const attributes = _readAttributes(currentNode);
      if (!attributes || _isClobbered(currentNode)) return;
      ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
      const hookEvent = {
        attrName: "",
        attrValue: "",
        keepAttr: true,
        allowedAttributes: ALLOWED_ATTR,
        forceKeepAttr: void 0
      };
      let l = attributes.length;
      const lcTag = transformCaseFunc(_readNodeName(currentNode));
      while (l--) {
        const attr = attributes[l];
        if (!attr) continue;
        const name = attr.name, namespaceURI = attr.namespaceURI, attrValue = attr.value;
        const lcName = transformCaseFunc(name);
        const initValue = attrValue;
        let value2 = name === "value" ? initValue : stringTrim(initValue);
        let recreatedNamedProp = false;
        hookEvent.attrName = lcName;
        hookEvent.attrValue = value2;
        hookEvent.keepAttr = true;
        hookEvent.forceKeepAttr = void 0;
        _executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
        value2 = hookEvent.attrValue;
        if (SANITIZE_NAMED_PROPS && (lcName === "id" || lcName === "name") && stringIndexOf(value2, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
          _removeAttribute(name, currentNode, attr);
          value2 = SANITIZE_NAMED_PROPS_PREFIX + value2;
          recreatedNamedProp = true;
        }
        if (_isUnsafeAttributeValue(name, value2)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (hookEvent.forceKeepAttr) continue;
        if (!hookEvent.keepAttr) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value2)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (SAFE_FOR_TEMPLATES) value2 = _stripTemplateExpressions(value2);
        if (!_isValidAttribute(lcTag, lcName, value2)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        value2 = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value2);
        if (value2 !== initValue) {
          if (_setAttributeValue(currentNode, name, namespaceURI, value2) && recreatedNamedProp) arrayPop(DOMPurify.removed);
        }
      }
      _executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
      _handleHookDetachedNode(currentNode, root);
    };
    const _sanitizeNode = function _sanitizeNode2(node, root) {
      _sanitizeElements(node, root);
      _sanitizeAttributes(node, root);
      if (_isDocumentFragment(node.content)) _sanitizeShadowDOM2(node.content);
    };
    const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
      let shadowNode = null;
      const shadowIterator = _createNodeIterator(fragment);
      _executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
      while (shadowNode = shadowIterator.nextNode()) {
        _executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
        _sanitizeNode(shadowNode, fragment);
        if (_readNodeType(shadowNode) === NODE_TYPE.element) {
          const innerSr = getShadowRoot(shadowNode);
          if (_isDocumentFragment(innerSr)) {
            _sanitizeAttachedShadowRoots(innerSr);
            _sanitizeShadowDOM2(innerSr);
          }
        }
      }
      if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(fragment);
      _executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
    };
    const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots2(root) {
      const stack = [{
        node: root,
        shadow: null
      }];
      while (stack.length > 0) {
        const item = stack.pop();
        if (item.shadow) {
          _sanitizeShadowDOM2(item.shadow);
          continue;
        }
        const node = item.node;
        const isElement = _readNodeType(node) === NODE_TYPE.element;
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push({
          node: childNodes[i],
          shadow: null
        });
        if (isElement) {
          const rootName = getNodeName ? getNodeName(node) : null;
          if (typeof rootName === "string" && transformCaseFunc(rootName) === "template") {
            const content = node.content;
            if (_isDocumentFragment(content)) stack.push({
              node: content,
              shadow: null
            });
          }
        }
        if (isElement) {
          const sr = getShadowRoot(node);
          if (_isDocumentFragment(sr)) stack.push({
            node: null,
            shadow: sr
          }, {
            node: sr,
            shadow: null
          });
        }
      }
    };
    const _sanitize = function _sanitize2(dirty) {
      let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      let body = null;
      let importedNode = null;
      let currentNode = null;
      let returnNode = null;
      IS_EMPTY_INPUT = !dirty;
      if (IS_EMPTY_INPUT) dirty = "<!-->";
      if (typeof dirty !== "string" && !_isNode(dirty)) {
        dirty = stringifyValue(dirty);
        if (typeof dirty !== "string") throw typeErrorCreate("dirty is not a string, aborting");
      }
      if (!DOMPurify.isSupported) return dirty;
      if (SET_CONFIG) {
        ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
        ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
      } else _parseConfig(cfg);
      ACTIVE_CONFIG = CONFIG;
      DOMPurify.removed = [];
      const inPlace = IN_PLACE && typeof dirty !== "string" && _isNode(dirty);
      let inPlaceNodes = [];
      const outerVisited = IN_PLACE_VISITED;
      const outerReturns = IN_PLACE_RETURNS;
      if (inPlace) {
        _neutralizePatchLinkage(dirty);
        inPlaceNodes = _collectLiveNodes(dirty);
        const nn = _readNodeName(dirty);
        if (typeof nn === "string") {
          const tagName = transformCaseFunc(nn);
          if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
            _failClosed(dirty, inPlaceNodes);
            throw typeErrorCreate("root node is forbidden and cannot be sanitized in-place");
          }
        }
        if (_isClobbered(dirty)) {
          _failClosed(dirty, inPlaceNodes);
          throw typeErrorCreate("root node is clobbered and cannot be sanitized in-place");
        }
        IN_PLACE_VISITED = setCreate();
        IN_PLACE_RETURNS = mapCreate();
      } else if (_isNode(dirty)) {
        body = _initDocument("<!---->");
        const scratchDocument = body.ownerDocument;
        importedNode = scratchDocument.importNode(dirty, true);
        const isHtmlElement = importedNode.nodeType === NODE_TYPE.element && _readNamespaceURI(importedNode) === HTML_NAMESPACE;
        if (isHtmlElement && scratchDocument.body && importedNode.nodeName === "BODY") {
          scratchDocument.documentElement.replaceChild(importedNode, scratchDocument.body);
          body = importedNode;
        } else if (isHtmlElement && importedNode.nodeName === "HTML") {
          scratchDocument.replaceChild(importedNode, scratchDocument.documentElement);
          body = importedNode;
        } else body.appendChild(importedNode);
        _sanitizeAttachedShadowRoots(body);
      } else {
        if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && dirty.indexOf("<") === -1) return _signOutput(dirty);
        body = _initDocument(dirty);
        if (!body) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : "";
      }
      if (body && FORCE_BODY) _forceRemove(body.firstChild);
      const walkRoot = inPlace ? dirty : body;
      let mirrorObserver = null;
      try {
        if (inPlace) {
          mirrorObserver = _observeMirrorTargets(inPlaceNodes);
          _sanitizeAttachedShadowRoots(dirty);
        }
        const nodeIterator = _createNodeIterator(walkRoot);
        while (currentNode = nodeIterator.nextNode()) _sanitizeNode(currentNode, walkRoot);
        if (inPlace) _sanitizeUnvisitedNodes(dirty, inPlaceNodes);
      } catch (error) {
        if (inPlace) _failClosed(dirty, inPlaceNodes);
        throw error;
      } finally {
        if (mirrorObserver) _neutralizeMirrorCopies(mirrorObserver);
        IN_PLACE_VISITED = outerVisited;
        IN_PLACE_RETURNS = outerReturns;
      }
      if (inPlace) {
        if (_neutralizeDiscarded(dirty, inPlaceNodes)) throw typeErrorCreate("a node selected for removal could not be safely returned; refusing to sanitize in place");
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(dirty);
        return dirty;
      }
      if (RETURN_DOM) {
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(body);
        if (RETURN_DOM_FRAGMENT) {
          returnNode = createDocumentFragment.call(body.ownerDocument);
          while (body.firstChild) returnNode.appendChild(body.firstChild);
        } else returnNode = body;
        if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) returnNode = importNode.call(originalDocument, returnNode, true);
        return returnNode;
      }
      if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(body);
      let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
      if (WHOLE_DOCUMENT && ALLOWED_TAGS["!doctype"] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) serializedHTML = "<!DOCTYPE " + body.ownerDocument.doctype.name + ">\n" + serializedHTML;
      return _signOutput(serializedHTML);
    };
    DOMPurify.sanitize = function(dirty) {
      let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      const outerConfig = ACTIVE_CONFIG;
      const outerTags = ALLOWED_TAGS;
      const outerAttr = ALLOWED_ATTR;
      const outerRemoved = DOMPurify.removed;
      ACTIVE_CONFIG = null;
      try {
        return _sanitize(dirty, cfg);
      } finally {
        ACTIVE_CONFIG = outerConfig;
        if (outerConfig) {
          if (!SET_CONFIG) _parseConfig(outerConfig);
          ALLOWED_TAGS = outerTags;
          ALLOWED_ATTR = outerAttr;
          DOMPurify.removed = outerRemoved;
        }
      }
    };
    DOMPurify.setConfig = function() {
      let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      _parseConfig(cfg);
      SET_CONFIG = true;
      SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
      SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
    };
    DOMPurify.clearConfig = function() {
      CONFIG = null;
      SET_CONFIG = false;
      SET_CONFIG_ALLOWED_TAGS = null;
      SET_CONFIG_ALLOWED_ATTR = null;
      trustedTypesPolicy = defaultTrustedTypesPolicy;
      emptyHTML = "";
    };
    DOMPurify.isValidAttribute = function(tag, attr, value2) {
      if (!CONFIG) _parseConfig({});
      const lcTag = transformCaseFunc(tag);
      const lcName = transformCaseFunc(attr);
      if (typeof value2 === "string" && (_isUnsafeAttributeValue(attr, value2) || !ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value2))) return false;
      return _isValidAttribute(lcTag, lcName, value2);
    };
    DOMPurify.addHook = function(entryPoint, hookFunction) {
      if (typeof hookFunction !== "function") return;
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      arrayPush(hooks[entryPoint], hookFunction);
    };
    DOMPurify.removeHook = function(entryPoint, hookFunction) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      if (hookFunction !== void 0) {
        const index2 = arrayLastIndexOf(hooks[entryPoint], hookFunction);
        return index2 === -1 ? void 0 : arraySplice(hooks[entryPoint], index2, 1)[0];
      }
      return arrayPop(hooks[entryPoint]);
    };
    DOMPurify.removeHooks = function(entryPoint) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      hooks[entryPoint] = [];
    };
    DOMPurify.removeAllHooks = function() {
      hooks = _createHooksMap();
    };
    return DOMPurify;
  }
  var purify_default = createDOMPurify();

  // src/fors.ts
  function forsChoices(tr2, select) {
    const band = select("band", tr2("Полоса", "Band"), [["V", "V · v_HIGH"], ["R", "R · R_SPECIAL"]]);
    const exposure = select("i", tr2("Экспозиция", "Exposure"), Array.from({ length: 8 }, (_, i) => [String(i + 1), String(i + 1)]));
    const star = select("star", tr2("Стандарт", "Standard"), [["WD", "WD 1620-391"], ["Vela", "Vela1 95"]]);
    const sky = select("sky", tr2("Область фона", "Sky region"), [
      ["left", tr2("Слева", "Left")],
      ["right", tr2("Справа", "Right")],
      ["both", tr2("Обе стороны", "Both sides")],
      ["near", tr2("Ближние области", "Inner regions")],
      ["quiet", tr2("11 тихих окон", "11 quiet boxes")]
    ]);
    const method = select("method", tr2("Метод", "Method"), [
      ["wd", tr2("Поправка WD", "WD correction")],
      ["vela", tr2("Поправка Vela", "Vela correction")],
      ["raw", tr2("Без поправки", "No correction")],
      ["ratio", tr2("Двойное отношение", "Double ratio")]
    ]);
    const radius = select("radius", tr2("Радиус в пикселях", "Radius in pixels"), [8, 4, 6, ...Array.from({ length: 14 }, (_, i) => 10 + 2 * i)].map((x) => [String(x), String(x)]));
    return { strips: band + exposure, throughput: band + star, aperture: band + sky + method, skyboxes: band + radius };
  }
  function maps(samples, position, { tr: tr2, num: num2 }) {
    const palette = ["#101b30", "#183455", "#1d5075", "#226e84", "#328c8d", "#56a88b", "#95c47d", "#d6d574", "#ffeb96", "#fff8d8"];
    const low = Math.min(+position.oleft, +position.eleft);
    const peak = Math.max(...samples.flatMap((r) => Array.from({ length: 41 }, (_, i) => +r["c" + i])));
    const range = Math.min(peak - low, position.band === "V" ? 6e3 : 12500);
    const figures = ["o", "e"].map((beam) => {
      const paths = palette.map(() => "");
      for (const r of samples.filter((r2) => r2.beam === beam)) {
        for (let i = 0; i < 41; i++) {
          const level = Math.sqrt(Math.max(0, (+r["c" + i] - low) / range));
          paths[Math.min(palette.length - 1, Math.floor(level * palette.length))] += "M" + i + " " + (20 - +r.y) + "h1v1h-1Z";
        }
      }
      const x = 20.5 + (+position[beam + "x"] - 1023.5) / 2;
      const y = 20.5 - (+position[beam + "y"] - (beam === "o" ? 167.5 : 76.5)) / 2;
      const title2 = beam === "o" ? tr2("Верхний луч o", "Upper beam o") : tr2("Нижний луч e", "Lower beam e");
      const alt = title2 + " · " + tr2("Фотоцентр в пикселях", "Photocentre in pixels") + " · x " + num2(+position[beam + "x"], 2) + " · y " + num2(+position[beam + "y"], 2);
      return `<figure><figcaption>${title2}</figcaption><svg role="img" aria-label="${alt}" viewBox="0 0 41 41">
   <g shape-rendering="crispEdges">${paths.map((d, i) => d ? '<path d="' + d + '" fill="' + palette[i] + '"/>' : "").join("")}</g>
   <circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#000" stroke-width=".55"/>
   <circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#fff" stroke-width=".24"/></svg></figure>`;
    }).join("");
    return '<div class="fors-pair">' + figures + "</div><p>" + tr2("Общая шкала яркости, ADU на пиксель", "Shared intensity scale, ADU per pixel") + " · " + num2(low, 0) + " – " + num2(low + range, 0) + ". " + tr2(
      "Светлее означает ярче. Круг показывает радиус 8 пикселей. Каждая ячейка объединяет 2 × 2 пикселя.",
      "Lighter cells are brighter. The circle has an eight-pixel radius. Each cell averages 2 × 2 pixels."
    ) + "</p>";
  }
  function forsStudy(study, options, ui) {
    const { tr: tr2, num: num2, table, plot, legend, report: report2 } = ui;
    const data2 = collection.comparison;
    const selected2 = (name) => data2["f22_" + name].filter((r) => Object.entries(options).every(([k, v]) => r[k] === v));
    const next = (id, ru, en) => '<a href="#compare/validation/' + id + '">' + tr2(ru, en) + " →</a>";
    const paper2 = '<a href="https://www.nature.com/articles/s41467-021-22000-x#Tab1">Bagnulo et al. ↗</a>';
    const radius = tr2("Радиус, пиксели", "Radius, pixels");
    const geometry = data2.f22_geometry.find((r) => r.band === options.band);
    const observation = tr2("Публикация, 20 марта 2020", "Published, 20 March 2020") + " · Pᵣ " + num2(+geometry.observed) + " ± " + num2(+geometry.error) + "%.";
    const hint = '<p class="dust-scroll">' + tr2("Прокрутите таблицу вправо, чтобы увидеть все столбцы.", "Scroll the table to the right to see all columns.") + "</p>";
    const numbers = (r, ...keys) => keys.map((k) => r[k] === "" ? "—" : num2(+r[k], 4));
    if (study === "strips") {
      const rows2 = selected2("positions"), r = rows2[0];
      const labels2 = [tr2("Верхний", "Upper"), tr2("Нижний", "Lower")];
      return report2(
        tr2("Где находится комета на матрице?", "Where is the comet on the detector?"),
        `
   <p>CHIP1 · Thor · ${r.utc.slice(11, 19)} UTC · ${tr2("Пластинка", "Retarder")} ${num2(+r.angle)}°. ${tr2("Расстояние по вертикали", "Vertical separation")} <strong>${num2(+r.separation, 2)} px</strong>.</p>
   ${maps(selected2("maps"), r, ui)}
   ${hint}${table(
          tr2("Центры FITS и фон в ADU", "FITS centres and sky in ADU"),
          [tr2("Луч", "Beam"), "x", "y", tr2("Слева", "Left"), tr2("Справа", "Right")],
          ["o", "e"].map((k, i) => [k, ...numbers(r, k + "x", k + "y", k + "left", k + "right")])
        )}
   <p>${labels2[0]} · o. ${labels2[1]} · e. ${tr2(
          "Переключайте экспозиции. Соседние звёзды движутся относительно кометы. Координаты начинаются с единицы и растут вправо и вверх. Снимки показаны после вычитания смещения, до вычитания фона.",
          "Switch exposures to see field stars move relative to the comet. Coordinates start at one and increase rightwards and upwards. These are bias-subtracted images before sky subtraction."
        )}</p>`,
        rows2,
        ["positions", "maps", "centres", "frames", "sky", "bias", "bias_stats", "night", "manifest"],
        '<a href="https://dataportal.eso.org/dataPortal/file/' + r.file + '">ESO FITS.Z ↗</a>' + next("throughput", "Стандарты", "Standards")
      );
    }
    if (study === "throughput") {
      const rows2 = selected2("standards");
      const ref = rows2.find((r) => r.radius === "8");
      const low = Math.min(0, ...rows2.map((r) => +r.excess)), high = Math.max(0.1, ...rows2.map((r) => +r.excess));
      const a = Math.floor(low * 10) / 10, b = Math.ceil(high * 10) / 10;
      return report2(
        tr2("Одинаков ли отклик двух лучей?", "Do the two beams respond equally?"),
        `
   <p>${tr2("При радиусе 8 пикселей отношение откликов", "At an eight-pixel radius the beam ratio is")} <strong>${num2(+ref.g, 5)} ± ${num2(+ref.err, 5)}</strong>.
   ${tr2(
          "Единица означает равные отклики. Поворот пластинки на 45° меняет знак сигнала и позволяет выделить постоянную разницу лучей.",
          "One means equal responses. A 45° retarder rotation reverses the signal and isolates a constant imbalance."
        )}</p>
   ${plot(
          tr2("Разница откликов, 100(g − 1), %", "Beam imbalance, 100(g − 1), %"),
          radius,
          [6, 8, 10, 12, 14, 16],
          [a, (a + b) / 2, b],
          [{ label: "g", points: rows2.map((r) => [+r.radius, +r.excess]) }]
        )}
   ${hint}${table(
          tr2("Стандарт и размер апертуры", "Standard and aperture size"),
          ["px", "g Q", "g U", "g", "σ g", "P %", "θ °"],
          rows2.map((r) => [r.radius, ...numbers(r, "gq", "gu", "g", "err", "p", "theta")])
        )}
   <p>${options.star === "WD" ? tr2(
          "Для слабополяризованного стандарта угол не указан. Отношение для 8 пикселей используется в основном расчёте кометы.",
          "The angle is omitted for this low-polarisation star. Its eight-pixel ratio is used in the reference comet reduction."
        ) : tr2(
          "В V в одном луче есть яркое пятно в 13,69 пикселя от центра. В R один пик достигает 61443 ADU. Угол показан в системе прибора.",
          "In V a bright patch lies 13.69 pixels from the centre of one beam. In R one peak reaches 61,443 ADU. Angles are in the instrument frame."
        )}</p>
   <p>${tr2("Оценка включает свойства детектора и апертуры. Ошибка учитывает только статистику измерения.", "The ratio includes detector and aperture effects. The error covers measurement statistics only.")}</p>`,
        rows2,
        ["standards", "halo", "centres", "flux", "geometry", "frames"],
        '<a href="https://www.eso.org/sci/facilities/paranal/instruments/fors/inst/pola.html">ESO ↗</a>' + next("aperture", "Апертура", "Aperture")
      );
    }
    if (study === "aperture") {
      const rows2 = selected2("growth");
      const ref = rows2.find((r) => r.radius === "8");
      const values = rows2.flatMap((r) => [+r.pr, +r.nq]);
      const limits = [Math.floor(Math.min(...values, +geometry.observed) * 2) / 2, 0, Math.max(0.5, Math.ceil(Math.max(...values) * 2) / 2)];
      const keys = ["Pᵣ", "NQ", tr2("Статья", "Paper")];
      return report2(
        tr2("Что меняет размер апертуры?", "Does the aperture size matter?"),
        `
   <p>${observation} ${tr2("Повторный расчёт при 8 пикселях", "Replay at eight pixels")} · <strong>Pᵣ ${num2(+ref.pr)}%</strong> · NQ ${num2(+ref.nq)}%.</p>
   ${legend(keys)}${plot(
          tr2("Поляризация и нулевая проверка, %", "Polarisation and null check, %"),
          radius,
          [4, 12, 20, 28, 36],
          limits,
          ["pr", "nq", "observed"].map((k, i) => ({ label: keys[i], points: rows2.map((r) => [+r.radius, +(r[k] ?? geometry[k])]) }))
        )}
   ${hint}${table(
          tr2("Два цикла по четыре угла, %", "Two cycles of four angles, %"),
          ["px", "Pᵣ", "σ Pᵣ", "Uᵣ", "σ Uᵣ", "NQ", "NU", "ΔPᵣ"],
          rows2.map((r) => [r.radius, ...numbers(r, "pr", "sp", "ur", "su", "nq", "nu", "delta")])
        )}
   <p>${tr2(
          "NQ и NU — полуразности двух циклов. Они должны быть близки к нулю. Большое отклонение предупреждает о систематической ошибке. ΔPᵣ дано относительно статьи. Формальные ошибки не включают выбор фона. В статье выбрано плато кривой, здесь показаны все радиусы.",
          "NQ and NU are half-differences between cycles. A large departure from zero warns of systematics. ΔPᵣ is relative to the paper. Formal errors omit sky selection. The authors chose a plateau. All radii are shown here."
        )}</p>`,
        rows2,
        ["growth", "controls", "geometry", "pointing", "signal", "flux", "sky", "quiet"],
        paper2 + next("skyboxes", "Проверка фона", "Sky check")
      );
    }
    const rows = selected2("scan");
    const quiet = rows.filter((r) => r.quiet === "1" && r.valid === "1");
    const valid = rows.filter((r) => r.valid === "1");
    const vals = quiet.map((r) => +r.pr).sort((a, b) => a - b);
    const lo = Math.floor(Math.min(...vals, +geometry.observed) * 2) / 2, hi = Math.max(0.5, Math.ceil(Math.max(...vals) * 2) / 2);
    const names2 = [tr2("Окна", "Boxes"), tr2("Статья", "Paper")];
    const points = quiet.map((r) => [+r.box, +r.pr]);
    return report2(
      tr2("Насколько важен выбор фона?", "How much does sky selection matter?"),
      `
  <p>${observation} ${tr2("Положительный поток в обоих лучах при всех углах", "Positive flux in both beams at every angle")} · ${valid.length} / 54.</p>
  <p>${tr2("Диапазон Pᵣ для 11 окон с наименьшим разбросом", "Pᵣ range for the 11 lowest-scatter boxes")} · <strong>${num2(vals[0])}% … ${num2(vals.at(-1))}%</strong>.</p>
  <div class="phys-key"><strong style="color:var(--mint)">● ${names2[0]}</strong><strong style="color:var(--gold)">┅┅ ${names2[1]}</strong></div>${plot(
        tr2("Pᵣ для каждого тихого окна, %", "Pᵣ by quiet box, %"),
        tr2("Номер окна", "Box number"),
        [1, 14, 27, 40, 54],
        [lo, 0, hi],
        [{ label: names2[0], points, scatter: true }, { label: names2[1], points: [[1, +geometry.observed], [54, +geometry.observed]] }]
      )}
  <p>${tr2(
        "Ранг 1 означает наименьший разброс. Для каждого окна размером 17 × 17 пикселей сравниваем разброс по всем 16 изображениям полосы и берём наибольший. В таблице прочерк означает неположительный поток хотя бы в одном луче. Смещения указаны в пикселях.",
        "Rank 1 means the smallest scatter. For each 17 × 17 pixel box we take the largest robust scatter across all 16 images in the band. A dash flags nonpositive flux in at least one beam. Offsets are in pixels."
      )}</p>
  ${hint}${table(
        tr2("Все положения фона", "All sky positions"),
        ["№", "Δx", "Δy", tr2("Ранг", "Rank"), "ADU", "Pᵣ %", "Uᵣ %", "NQ %", "NU %"],
        rows.map((r) => [r.box, r.dx, r.dy, r.rank, ...numbers(r, "score", "pr", "ur", "nq", "nu")])
      )}
  <p>${tr2(
        "Каждая точка использует одно окно. В режиме «11 тихих окон» сначала берётся медиана фонов, затем вычисляется поляризация. Эти две процедуры могут дать разные ответы.",
        "Each point uses one box. The 11 quiet boxes option takes the median sky first and then calculates polarisation. The two procedures can differ."
      )}</p>`,
      rows,
      ["scan", "windows", "quiet", "controls", "growth"],
      paper2 + next("strips", "Изображения", "Images")
    );
  }

  // src/dust-bands.ts
  function dustChoices(tr2, num2, select) {
    const shape = select("shape", tr2("Форма", "Shape"), [["chain", tr2("Цепь", "Chain")], ["tetra", tr2("Тетраэдр", "Tetrahedron")]]);
    const composition = select("carbon", tr2("Объём графита", "Graphite volume"), [["0", "0%"], ["0.25", "25%"]]) + select("slope", tr2("Показатель q", "Exponent q"), ["2.5", "3.5", "4.5"].map((x) => [x, num2(+x)]));
    const grain = shape + composition;
    const portion = select("fraction", tr2("Доля площади агрегатов", "Aggregate area fraction"), [["0.2", "20%"], ["0.05", "5%"], ["0.5", "50%"]]);
    const model = select("model", tr2("Отклик", "Response"), [["system", tr2("Вся система", "Full model")], ["filter", tr2("Только фильтр", "Filter only")]]);
    return {
      fors2: grain + portion,
      wavelengths: grain + portion + model,
      orientations: grain + portion + model,
      admixture: grain + model,
      radii: grain + portion + model,
      scrambles: grain + portion + model,
      axis: composition + portion + model,
      fractions: grain + model,
      lebedev: composition + portion + model,
      "tetra-runs": composition + portion + model,
      "tetra-sizes": composition + portion + model,
      "tetra-area": composition + model
    };
  }
  function dustStudy(study, options, { tr: tr2, num: num2, table, dots, plot, legend, report: report2 }) {
    const data2 = collection.comparison;
    const tetra = ["lebedev", "tetra-runs", "tetra-sizes", "tetra-area"].includes(study);
    const recent = tetra || ["radii", "scrambles", "axis", "fractions"].includes(study);
    const rowsFor = (name) => data2[(tetra ? "t23_" : recent ? "r21_" : "d19_") + name].filter((r) => Object.entries(options).every(([key, value2]) => r[key] === value2));
    const next = (id, ru, en) => '<a href="#compare/validation/' + id + '">' + tr2(ru, en) + " →</a>";
    const paper2 = '<a href="https://www.nature.com/articles/s41467-021-22000-x#Tab1">Bagnulo et al. ↗</a>';
    const seed = (v) => v === "all" ? tr2("Вместе", "Pooled") : v;
    const pair = (a, b) => "V " + num2(a, 4) + "% · R " + num2(b, 4) + "%";
    const observed = "<p>" + tr2(
      "20 марта 2020 · фаза 18,06°. Наблюдения в V дали −1,05 ± 0,15%, в R −0,82 ± 0,13%.",
      "20 March 2020 · phase 18.06°. Observed polarisation was −1.05 ± 0.15% in V and −0.82 ± 0.13% in R."
    ) + "</p>";
    const unit = tr2("Изменение поляризации, п. п.", "Change in polarisation, percentage points");
    const diff = (r, ref) => ({ ...r, dV: String(+r.V - +ref.V), dR: String(+r.R - +ref.R) });
    const values = (r, ...keys) => keys.map((k) => num2(+r[k], 5));
    const labels2 = [["dV", "V"], ["dR", "R"]];
    if (study === "fors2") {
      const names3 = {
        filter: tr2("Фильтр", "Filter"),
        air: tr2("Атмосфера", "Air"),
        mirrors: tr2("Зеркала", "Mirrors"),
        detector: "Thor",
        system: tr2("Вместе", "Combined"),
        belenos: tr2("Замена на Belenos", "With Belenos"),
        blue: tr2("Синий наклон", "Blue tilt"),
        red: tr2("Красный наклон", "Red tilt")
      };
      const sample = rowsFor("models").filter((r) => r.nodes === "129" && r.radii === "9");
      const ref = sample.find((r) => r.model === "filter");
      const rows2 = sample.map((r) => {
        const mean2 = (b) => data2.d19_weights.find((w) => w.band === b && w.model === r.model).nm;
        return { ...diff(r, ref), nmV: mean2("V"), nmR: mean2("R") };
      });
      const system = rows2.find((r) => r.model === "system");
      return report2(
        tr2("Как меняют результат оптика и воздух?", "How do optics and air affect the result?"),
        `
    <p>${tr2("Поляризация с фильтром и солнечным спектром", "Polarisation with filter and solar spectrum")} · ${pair(+ref.V, +ref.R)}.
    ${tr2("С атмосферой, зеркалами и матрицей", "With air, mirrors and detector")} · ${pair(+system.V, +system.R)}.</p>
    ${dots(unit, rows2, rows2.map((r) => names3[r.model]), labels2, 0.01)}
    ${table(
          tr2("Отклик относительно фильтра", "Response relative to filter"),
          ["№", tr2("Вес", "Weight"), "λ̄ V · nm", "λ̄ R · nm", "V %", "R %", "ΔV", "ΔR"],
          rows2.map((r, i) => [String(i + 1), names3[r.model], num2(+r.nmV, 2), num2(+r.nmR, 2), ...values(r, "V", "R", "dV", "dR")])
        )}
    <p>${tr2(
          "Строки 2–4 добавляют к фильтру по одному множителю. Строка 5 объединяет все три. В строках 6–8 меняется матрица или вводится наклон ±10% на 100 нм. Воздушная масса известна из 16 экспозиций. Два отражения от алюминия и средняя прозрачность Паранала приближённые.",
          "Rows 2–4 add one factor each to the filter. Row 5 combines all three. Rows 6–8 replace the detector or apply a tilt of ±10% per 100 nm. Airmass comes from 16 exposures. Two aluminium reflections and mean Paranal transmission are approximations."
        )}</p>${observed}`,
        rows2,
        ["weights", "curves", "exposures", "settings", "headers", "sources", "exposure_effects", "models", "stability"],
        paper2 + next("wavelengths", "Сетка длин волн", "Wavelength grid")
      );
    }
    if (study === "wavelengths") {
      const rows2 = rowsFor("models").filter((r) => +r.nodes >= 9 && r.radii === "9" && r.order === "10").sort((a, b) => +a.nodes - +b.nodes);
      const last = rows2.at(-1);
      const sample = rows2.map((r) => diff(r, last));
      const coarse = rowsFor("models").find((r) => r.nodes === "3");
      const old = coarse ? "<p>" + tr2("Три гауссовых узла на полосу", "Three Gaussian nodes per band") + " · " + pair(+coarse.V, +coarse.R) + ".</p>" : "";
      return report2(
        tr2("Достаточно ли длин волн?", "How fine should the wavelength grid be?"),
        `
   <p>${tr2(
          "От 340 до 880 нм удваиваем число интервалов. Сопоставляем каждый результат с самым подробным расчётом. В нём 129 узлов и девять радиусов.",
          "We double the number of intervals between 340 and 880 nm. Differences are relative to the finest run with 129 wavelengths and nine radii."
        )}</p>
   ${dots(unit, sample, rows2.map((r) => r.nodes), labels2, 0.01)}
   ${table(
          tr2("Проверка шага", "Grid refinement"),
          ["№", tr2("Узлы", "Nodes"), "V %", "R %", "ΔV", "ΔR"],
          sample.map((r, i) => [String(i + 1), r.nodes, ...values(r, "V", "R", "dV", "dR")])
        )}
   ${old}<p>${tr2(
          "Сначала интерполируем интенсивности на точки фильтра, затем складываем их с фотонными весами. Нулевое отклонение в последней строке задано выбором отсчёта.",
          "We interpolate intensities to filter samples before folding in photon weights. The last row has zero difference by construction."
        )}</p>${observed}`,
        sample,
        ["models", "stability", "intensity", "reference", "control"],
        paper2 + next("orientations", "Ориентации", "Orientations")
      );
    }
    if (study === "orientations") {
      const rows2 = rowsFor("replicas");
      const all3 = rows2.find((r) => r.seed === "all");
      const model = rowsFor("models").find((r) => r.nodes === "129" && r.radii === "9");
      return report2(
        tr2("Что меняет поворот частиц?", "How much do particle rotations matter?"),
        `
   <p>${tr2(
          "Четыре серии по 256 ориентаций. В каждой серии первые 128 входят в полный набор. Последняя строка объединяет интенсивности до вычисления поляризации.",
          "Four runs of 256 orientations. Each includes its first 128 as a subset. The final row pools intensities before calculating polarisation."
        )}</p>
   ${dots(tr2("Поляризация при 256 поворотах, %", "Polarisation for 256 rotations per run, %"), rows2, rows2.map((r) => seed(r.seed)), [["V", "V"], ["R", "R"]], 0.5)}
   ${table(
          tr2("Ориентации · поляризация в %", "Rotations · polarisation in %"),
          ["№", tr2("Серия", "Run"), "V 128", "V 256", "R 128", "R 256"],
          rows2.map((r, i) => [String(i + 1), seed(r.seed), ...values(r, "V128", "V", "R128", "R")])
        )}
   <p>${tr2("Общая оценка", "Pooled result")} · ${pair(+all3.V, +all3.R)}.
   ${tr2("Стандартное отклонение между сериями в процентных пунктах", "Between-run standard deviation in percentage points")} · V ${num2(+model.sdV, 4)}, R ${num2(+model.sdR, 4)}.</p>${observed}`,
        rows2,
        ["replicas", "models", "intensity", "control"],
        paper2 + next("admixture", "Диапазон долей", "Allowed fractions")
      );
    }
    const scrollHint = '<p class="dust-scroll">' + tr2("Прокрутите таблицу вправо, чтобы увидеть все столбцы.", "Scroll the table to the right to see all columns.") + "</p>";
    const names2 = {
      first: tr2("Первые 4", "First 4"),
      last: tr2("Новые 4", "New 4"),
      all: tr2("Все 8", "All 8"),
      old129: "2.19 · 129 λ",
      old65: "2.19 · 65 λ",
      axis21: tr2("Ось · 21", "Axis · 21"),
      axis41: tr2("Ось · 41", "Axis · 41")
    };
    const rule = tr2("Квадратура", "Quadrature");
    const run = (r) => names2[r.run] ?? r.run;
    if (tetra) {
      for (const n2 of [11, 21, 41, 81]) names2["r" + n2] = rule + " · " + n2;
      names2.d29 = tr2("Степень 29", "Degree 29");
      names2.s12 = tr2("12 углов", "12 spins");
      names2.wave33 = "33 λ";
    }
    if (study === "lebedev" || study === "tetra-runs" || study === "tetra-sizes") {
      const angular = study === "lebedev", rotations = study === "tetra-runs";
      const source = angular ? "angles" : rotations ? "rotations" : "steps";
      const sample = rowsFor(source);
      const ref = sample.at(-1);
      const rows2 = sample.map((r) => diff(r, ref));
      const label = (r) => angular ? r.degree + " × " + r.spins : rotations ? run(r) : r.radii;
      const title2 = angular ? tr2("Сколько направлений нужно тетраэдру?", "How many directions does a tetrahedron need?") : rotations ? tr2("Что изменит другой способ усреднения?", "What changes with the averaging method?") : tr2("Достаточно ли шага 5 нм?", "Is a 5 nm step small enough?");
      const heading = angular ? tr2("Степень × углы", "Degree × spins") : rotations ? tr2("Серия", "Run") : tr2("Радиусы", "Radii");
      const intro = angular ? tr2(
        "Четыре сферы образуют правильный тетраэдр. Меняем направление света и поворачиваем вокруг него плоскость рассеяния. В строках 1–4 и 7 сравниваем степени квадратуры Лебедева. В строках 5–7 меняем число поворотов. Везде 41 радиус.",
        "Four spheres form a regular tetrahedron. We vary the incident direction and rotate the scattering plane around it. Rows 1–4 and 7 vary the Lebedev degree. Rows 5–7 vary the number of spins. All use 41 radii."
      ) : rotations ? tr2(
        "Первые восемь строк показывают серии Соболя по 256 поворотов. В девятой объединены их интенсивности. В десятой использованы 590 направлений и 24 угла вокруг луча. Во всех строках 21 радиус и 65 длин волн.",
        "The first eight rows use 256 Sobol rotations each. Row 9 pools their intensities. Row 10 uses 590 directions and 24 spins per ray. Every row uses 21 radii and 65 wavelengths."
      ) : tr2(
        "При одной угловой сетке меняем радиусы малых сфер от 80 до 280 нм. В сетках из 5, 9 и 17 точек шаг неодинаков. В сетках из 11, 21, 41 и 81 точки он равен 20, 10, 5 и 2,5 нм.",
        "With the same angular grid we vary small sphere radii from 80 to 280 nm. The 5, 9 and 17 point grids use uneven spacing. The 11, 21, 41 and 81 point grids use 20, 10, 5 and 2.5 nm steps."
      );
      const route2 = angular ? next("tetra-runs", "Серии поворотов", "Rotation runs") : rotations ? next("tetra-sizes", "Шаг по радиусу", "Radius spacing") : next("tetra-area", "Доли в двух полосах", "Two-band fractions");
      const files = angular ? ["rule", "controls", "spectrum"] : rotations ? ["bounds", "angles"] : ["spectrum", "midpoints"];
      const check = angular ? rows2[3] : rows2.at(-2);
      const comparison = angular ? tr2("Степень 29 → 41", "Degree 29 → 41") : rotations ? tr2("Восемь серий → квадратура", "Eight runs → quadrature") : tr2("Шаг 5 → 2,5 нм", "Step 5 → 2.5 nm");
      const stable = Math.abs(+check.dV) <= 0.015 && Math.abs(+check.dR) <= 0.013;
      const verdict = stable ? tr2(
        "В обеих полосах сдвиг не превышает десятой части ошибки наблюдения.",
        "Both shifts are within one tenth of the observational error."
      ) : tr2(
        "Хотя бы в одной полосе сдвиг больше десятой части ошибки наблюдения.",
        "At least one shift exceeds one tenth of the observational error."
      );
      return report2(title2, `
   <p>${intro}</p><p>${tr2("Разности отсчитаны от последней строки", "Differences are relative to the final row")} · ${pair(+ref.V, +ref.R)}.</p>
   ${dots(unit, rows2, rows2.map(label), labels2, 0.01)}
   ${scrollHint}${table(
        tr2("Поляризация и сдвиг в п. п.", "Polarisation and shifts in percentage points"),
        ["№", heading, "V %", "R %", "ΔV", "ΔR"],
        rows2.map((r, i) => [String(i + 1), label(r), ...values(r, "V", "R"), num2(+r.dV, 7), num2(+r.dR, 7)])
      )}
   <p><strong>${comparison}</strong> · |ΔV| ${num2(Math.abs(+check.dV), 7)} · |ΔR| ${num2(Math.abs(+check.dR), 7)} ${tr2("п. п.", "percentage points")}. ${verdict}</p>
   ${observed}`, rows2, [source, "stability", ...files], paper2 + route2);
    }
    if (study === "radii") {
      const sample = rowsFor("steps");
      const fine = sample.at(-1);
      const rows2 = sample.map((r) => diff(r, fine));
      return report2(
        tr2("Как влияет шаг по радиусу?", "Does radius spacing matter?"),
        `
   <p>${tr2(
          "От 80 до 280 нм. Сравните пять сеток при одних и тех же 2048 поворотах и 65 длинах волн. Разности отсчитаны от шага 10 нм.",
          "From 80 to 280 nm. Five grids share 2,048 rotations and 65 wavelengths. Differences are relative to 10 nm spacing."
        )}</p>
   ${dots(unit, rows2, rows2.map((r) => r.radii), labels2, 0.01)}
   ${scrollHint}${table(
          tr2("Поляризация и отклонение от 21 узла", "Polarisation and difference from 21 radii"),
          ["№", tr2("Радиусы", "Radii"), "V %", "R %", "ΔV", "ΔR"],
          rows2.map((r, i) => [String(i + 1), r.radii, ...values(r, "V", "R", "dV", "dR")])
        )}
   <p>${tr2(
          "В исходной сетке из девяти радиусов последние интервалы вдвое шире остальных. В третьей строке добавлены 220 и 260 нм. В четвёртой пополам делится каждый старый интервал. При усреднении учитываем ширину интервала и площадь частицы.",
          "The last two intervals in the nine-radius grid are twice as wide as the others. Row 3 adds 220 and 260 nm. Row 4 bisects each old interval. The average accounts for interval width and particle area."
        )}</p>${observed}`,
        rows2,
        ["steps", "spectrum", "stability", "reference", "controls"],
        paper2 + next("scrambles", "Восемь серий", "Eight runs")
      );
    }
    if (study === "scrambles") {
      const rows2 = rowsFor("series");
      const fine = rowsFor("steps").at(-1);
      return report2(
        tr2("Насколько расходятся серии поворотов?", "How much do rotation runs vary?"),
        `
   <p>${tr2(
          "У каждой серии своё начальное число. Первые 128 поворотов входят в 256. В последних трёх строках объединяем интенсивности четырёх исходных серий, четырёх новых и всех восьми. Во всех строках 21 радиус.",
          "Each run has its own seed. The first 128 rotations form a subset of 256. The final three rows pool intensities for the original four runs, the four new ones and all eight. All rows use 21 radii."
        )}</p>
   ${dots(tr2("Поляризация при 256 поворотах на серию, %", "Polarisation with 256 rotations per run, %"), rows2, rows2.map(run), [["V", "V"], ["R", "R"]], 0.5)}
   ${scrollHint}${table(
          tr2("Серии и их объединения, %", "Individual and pooled runs, %"),
          ["№", tr2("Серия", "Run"), "V 128", "V 256", "R 128", "R 256"],
          rows2.map((r, i) => [String(i + 1), run(r), ...values(r, "V128", "V", "R128", "R")])
        )}
   <p>${tr2("Стандартное отклонение между восемью сериями, п. п.", "Standard deviation across eight runs, percentage points")} · V ${num2(+fine.sdV, 5)}, R ${num2(+fine.sdR, 5)}.
   ${tr2("Этот разброс характеризует численный расчёт. Наблюдательная ошибка приведена отдельно.", "This spread measures numerical variation. Observational errors are given separately.")}</p>${observed}`,
        rows2,
        ["series", "steps", "spectrum", "singles", "stability"],
        paper2 + next("axis", "Ось цепочки", "Chain axis")
      );
    }
    if (study === "axis") {
      const sample = rowsFor("angles");
      const rows2 = sample.map((r) => diff(r, sample.at(-1)));
      const method = (r) => r.method === "sobol" ? tr2("Соболь", "Sobol") : tr2("Ось", "Axis");
      return report2(
        tr2("Как усреднить направления цепочки?", "How should chain directions be averaged?"),
        `
   <p>${tr2(
          "Цепочка из четырёх сфер при повороте вокруг оси не меняется. Поэтому можно задать направления оси по угловой сетке и обойтись без случайного выбора. Все разности отсчитаны от последней строки.",
          "A chain of four spheres is invariant under rotation around its axis. An angular grid therefore suffices without random sampling. Differences are relative to the final row."
        )}</p>
   ${dots(unit, rows2, rows2.map((r) => r.radii + " × " + r.directions), labels2, 0.01)}
   ${scrollHint}${table(
          tr2("Радиусы и направления оси", "Radii and axis directions"),
          ["№", tr2("Метод", "Method"), tr2("Радиусы", "Radii"), tr2("Направления", "Directions"), "V %", "R %", "ΔV", "ΔR"],
          rows2.map((r, i) => [String(i + 1), method(r), r.radii, r.directions, ...values(r, "V", "R", "dV", "dR")])
        )}
   <p>${tr2(
          "Строки 1 и 3 различаются способом усреднения. Строки 2, 3 и 6 меняют только шаг по радиусу. Последние три строки показывают, как меняется результат на 41 радиусе при увеличении числа направлений.",
          "Rows 1 and 3 change the averaging method. Rows 2, 3 and 6 vary only radius spacing. The last three rows show the effect of more directions at 41 radii."
        )}</p>${observed}`,
        rows2,
        ["angles", "axis", "axis_checks", "refinement", "stability", "spectrum"],
        paper2 + next("fractions", "Доли в V и R", "Fractions in V and R")
      );
    }
    const rows = rowsFor(recent ? "bounds" : "allowed");
    const all2 = rows.at(-1);
    const range = (r, b) => r[b + "lo"] === "" ? tr2("нет", "none") : num2(+r[b + "lo"] * 100, 3) + "–" + num2(+r[b + "hi"] * 100, 3);
    const common = all2.lo === "" ? tr2("Общей доли нет.", "No common fraction.") : tr2("Общая доля", "Common fraction") + " · " + range(all2, "") + "%";
    const context = tetra ? "<p>" + tr2(
      "Сначала объединяем восемь серий поворотов на 21 радиусе. Затем используем квадратуру. В строках 4–6 на 41 радиусе отдельно меняем степень, число поворотов и число длин волн. График показывает последнюю строку с шагом 2,5 нм.",
      "First we pool eight rotation runs on 21 radii, then switch to quadrature. Rows 4–6 use 41 radii and separately vary the degree, spins and wavelengths. The graph shows the final row with 2.5 nm spacing."
    ) + "</p>" : recent ? "<p>" + tr2(
      "В первых двух строках девять радиусов и четыре серии при разном числе длин волн. Далее используем 65 длин волн и 21 радиус. Для цепочки отдельно проверяем 21 и 41 радиус при 1600 направлениях оси.",
      "The first two rows use nine radii and four runs with different wavelength counts. We then use 65 wavelengths and 21 radii. For chains we also test 21 and 41 radii with 1,600 axis directions."
    ) + "</p>" : "";
    const lines = ["v", "r"].map((b) => ({ label: b.toUpperCase(), points: Array.from({ length: 101 }, (_, i) => {
      const mix = (k) => i * +all2[b + k] + (100 - i) * +all2[b + k.toUpperCase()];
      const s = mix("s"), p = mix("p");
      return [i, 100 * (s - p) / (s + p)];
    }) }));
    const vals = lines.flatMap((l) => l.points.map((p) => p[1]));
    const limits = [Math.floor(Math.min(...vals, -1.2)), 0, Math.ceil(Math.max(...vals, 1))];
    return report2(
      tr2("Есть ли общая доля для V и R?", "Can one fraction fit both V and R?"),
      `
  ${observed}${context}<p><strong>${recent ? run(all2) : seed(all2.seed)} · ${common}</strong> ${tr2("Допустимая доля площади, %", "Allowed area fraction, %")} · V ${range(all2, "v")} · R ${range(all2, "r")}</p>
  ${legend(["V", "R"])}${plot(tr2("Поляризация, %", "Polarisation, %"), tr2("Доля площади агрегатов, %", "Aggregate area fraction, %"), [0, 25, 50, 75, 100], limits, lines)}
  ${scrollHint}${table(
        tr2("Допустимая доля площади, %", "Allowed area fraction, %"),
        ["№", tr2("Серия", "Run"), "V", "R", "V ∩ R"],
        rows.map((r, i) => [String(i + 1), recent ? run(r) : seed(r.seed), range(r, "v"), range(r, "r"), range(r, "")])
      )}
  <p>${tr2(
        "Границы получены решением неравенств для интенсивностей. Совпадение требует одной и той же доли в обеих полосах. Это проверка при заданных составе, форме и распределении размеров. Доля площади не равна доле массы.",
        "Bounds come from intensity inequalities. Both bands must admit the same fraction for the selected composition, shape and size law. Area fraction differs from mass fraction."
      )}</p>`,
      rows,
      tetra ? ["bounds", "rotations", "steps", "angles", "stability"] : recent ? ["bounds", "singles", "stability", "series", "angles"] : ["allowed", "replicas", "models", "intensity"],
      paper2 + (tetra ? next("lebedev", "Угловая сетка", "Angular grid") : recent ? next("fors2", "Отклик FORS2", "FORS2 response") : next("radii", "Радиусы пыли", "Dust radii"))
    );
  }

  // src/compare.ts
  var data = collection.comparison;
  var objects = ["1I", "2I", "3I"];
  var colours = ["var(--mint)", "var(--gold)", "var(--blue)"];
  var elem = (id) => document.getElementById("cmp-" + id);
  var val = (id) => elem(id).value;
  var interval = (a, b) => a === b ? a : a + " – " + b;
  var selected = (rows) => rows.filter((r) => r.role === "primary");
  var repo = "https://github.com/bormaxi8080/ouamuamua/blob/main/data/comparison/README.md";
  function compare(id, lang2, esc) {
    const tr2 = (a, b) => lang2 === "ru" ? a : b;
    const tabs = {
      orbits: tr2("Пролёты", "Flybys"),
      chemistry: tr2("Наблюдения", "Observations"),
      dust: tr2("Пыль 2I", "2I dust"),
      validation: tr2("Проверка моделей", "Model validation"),
      systematics: tr2("Источники ошибок", "Systematic errors"),
      repeat: tr2("Погрешности", "Uncertainties"),
      calibration: tr2("Калибровка", "Calibration"),
      retrieval: tr2("Физика комы", "Coma physics"),
      reduction: tr2("Повторный анализ", "Reanalysis"),
      profiles: tr2("Кома 3I", "3I coma"),
      audit: tr2("Проверка данных", "Data checks"),
      questions: tr2("Открытые вопросы", "Open questions")
    };
    const [section, requestedStudy] = id.split("/");
    const mode = Object.hasOwn(tabs, section) ? section : "orbits";
    const objNames = ["1I / ʻOumuamua", "2I / Borisov", "3I / ATLAS"];
    const au = tr2("а.е.", "au");
    const days = tr2("Сутки от перигелия", "Days from perihelion");
    const num2 = (n2, d = 3) => n2.toLocaleString(lang2, { maximumFractionDigits: d, useGrouping: false });
    const fmt = (s) => {
      if (!s) return "";
      if (Math.abs(+s) < 1e6) return num2(+s, 5);
      const [m, e] = Number(s).toExponential().split("e");
      return `${num2(+m)} × 10<sup>${Number(e)}</sup>`;
    };
    const species = (s) => s === "dust" ? tr2("пыль", "dust") : esc(s).replace(/[234]/g, (x) => "₀₁₂₃₄"[+x]);
    const measure = (r) => r.quantity === "12C/13C" ? "¹²C/¹³C · " + species(r.species) : r.quantity === "ratio" ? species(r.species) + "/" + species(r.denominator) : esc(r.quantity) + " · " + species(r.species);
    const kinds2 = { interval: tr2("Диапазон", "Range"), missing: tr2("Нет данных", "No data"), estimate: tr2("Оценка", "Estimate"), upper: tr2("Предел сверху", "Upper bound"), lower: tr2("Предел снизу", "Lower bound") };
    const amount = (r) => r.kind === "interval" ? interval(r.low, r.high) : r.kind === "missing" ? kinds2.missing : (r.kind === "upper" ? "&lt; " : r.kind === "lower" ? "&gt; " : "") + fmt(r.value) + (r.sigma ? " ± " + fmt(r.sigma) : "") + (r.unit === "1" ? "" : " " + esc(r.unit));
    const link2 = (r) => `<a href="${esc(r.url)}">${esc(r.source)} · ${esc(r.page)} ↗</a>`;
    const table = (title2, cols, rows) => `<div class="scroll" role="region" aria-label="${title2}" tabindex="0"><table>
  <caption>${title2}</caption><thead><tr>${cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((row2) => `<tr>${row2.map((c, i) => (mode === "systematics" || mode === "validation") && i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const select = (name, label, choices) => `<label>${label}<select id="cmp-${name}">${choices.map(([value2, text2]) => `<option value="${esc(value2)}">${esc(text2)}</option>`).join("")}</select></label>`;
    const slider = (name, label, min, max, v) => `<label class="cmp-slider">${label} <b id="cmp-readout"></b><input type="range" id="cmp-${name}" min="${min}" max="${max}" value="${v}"></label>`;
    const download = (ext, body) => `<a download="atlas-${mode}-${archive.version}.${ext}" id="cmp-${ext}" href="data:${ext === "json" ? "application/json" : "text/csv"};charset=utf-8,${encodeURIComponent(body)}">${ext.toUpperCase()} ↓</a>`;
    const json = (result) => download("json", JSON.stringify({ version: archive.version, mode, ...result }, null, 2));
    const status = (s) => {
      elem("status").textContent = s;
    };
    function plot(title2, xTitle, xs, ys, series, cursor, logY = false) {
      const panelWidth = elem("result").clientWidth;
      const width = Math.max(302, Math.min(850, mode !== "profiles" && innerWidth > 800 ? (panelWidth - 28) * 0.6 : panelWidth));
      const inset = series.some((s) => s.scatter && (s.dx ?? 0) < 0) ? 8 : 0;
      const x = (v) => 46 + inset + (width - 72 - inset) * (v - xs[0]) / (xs.at(-1) - xs[0]);
      const y = (v) => 155 - 140 * (v - ys[0]) / (ys.at(-1) - ys[0]);
      const ticks = ys.map((v) => `<path d="M46 ${y(v)}H${width - 26}" stroke="var(--rule)"/><text text-anchor="end" x="39" y="${y(v) + 4}">${logY ? "1e" + v : num2(v)}</text>`);
      const paths = series.map(({ scatter, points, dx = 0 }, i) => {
        const color = colours[i];
        if (scatter) return points.map(([u, v, kind2, tip]) => `<g transform="translate(${x(u) + dx} ${y(v)})" fill="${color}" stroke="${color}"><title>${esc(tip)}</title>${kind2 === "upper" ? '<path d="M-5 -4H5L0 5Z" fill="var(--bg)" stroke-width="2"/>' : i === 1 ? '<rect x="-3" y="-3" width="6" height="6"/>' : '<circle r="3.5"/>'}</g>`).join("");
        return `<polyline points="${points.map(([u, v]) => x(u).toFixed(2) + "," + y(v).toFixed(2)).join(" ")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="${["none", "9 4", "3 3"][i]}"/>`;
      });
      return `<figure><figcaption>${title2}</figcaption><svg role="img" aria-label="${title2} · ${xTitle}" viewBox="0 0 ${width} 185">
    ${ticks.join("")}${xs.map((v) => `<text x="${x(v)}" y="177" text-anchor="middle">${num2(v)}</text>`).join("")}
    ${cursor === void 0 ? "" : `<path class="cmp-cursor" d="M${x(cursor)} 9V159" stroke="var(--ink)" stroke-dasharray="4 3"/>`}
    ${paths.join("")}</svg><div class="cmp-axis">${xTitle}</div></figure>`;
    }
    const legend = (names2) => `<div class="phys-key">${names2.map((name, i) => `<strong style="color:${colours[i]}">${["━━", "┅┅", "····"][i]} ${name}</strong>`).join("")}</div>`;
    const files = (...names2) => names2.map((n2) => `<a download href="data/comparison/${n2}.csv">${n2}.csv ↓</a>`).join("");
    const flybyFields = () => slider("day", days, -179, 179, 0) + select("gas", tr2("Активность", "Activity"), ["H2O", "CO", "CO2"].map((s) => [s, species(s)]));
    function flyby() {
      const day2 = Number(val("day")), gas = val("gas");
      elem("readout").textContent = String(day2);
      const series = objects.map((o) => data.orbits.filter((r) => r.object === o));
      const points = selected(data.atlas).filter((r) => r.quantity === "Q" && r.species === gas && r.kind !== "missing");
      const atDay = series.map((rows) => rows.find((r) => +r.day === day2));
      const chart = (field2) => series.map((rows, i) => ({ label: objects[i], points: rows.map((r) => [+r.day, +r[field2]]) }));
      const activity = objects.map((o) => ({ label: o, scatter: true, points: points.filter((r) => r.object === o).map((r) => [+r.day, Math.log10(+r.value), r.kind, [o, r.start, r.instrument, r.kind, r.value].join(" · ")]) }));
      const xs = [-179, -90, 0, 90, 179];
      const title2 = tr2("Расстояние до Солнца", "Distance to Sun") + ", " + au;
      const velocity = tr2("Скорость относительно Солнца, км/с", "Heliocentric speed, km/s");
      const nearby = objects.map((o) => points.filter((r) => r.object === o && Math.abs(+r.day - day2) <= 3));
      const earth = data.events.filter((r) => r.centre === "earth");
      const comparison = atDay.map((r, i) => {
        const close = earth.find((e) => e.object === r.object.toLowerCase());
        return [objNames[i], r.tdb.slice(0, 10), num2(+r.sun_au, 4), num2(+r.speed_km_s, 2), num2(+close.au, 5) + " · " + close.tdb.slice(0, 10)];
      });
      status(days + " " + day2 + " · " + species(gas));
      return legend(objNames) + `<div class="cmp-flight"><div>${plot(title2, days, xs, [0, 1, 2, 3, 4, 5, 6, 7], chart("sun_au"), day2)}
   ${plot(velocity, days, xs, [0, 30, 60, 90], chart("speed_km_s"), day2)}
   ${plot("Q(" + species(gas) + ") · s⁻¹ · log", days, xs, [22, 24, 26, 28, 30], activity, day2, true)}</div>
   <div>${atDay.map((r, i) => `<section><h2 style="color:${colours[i]}">${objNames[i]}</h2>
    <div>${r.tdb.slice(0, 10)} TDB</div><strong>${num2(+r.sun_au, 4)} ${au} · ${num2(+r.speed_km_s, 2)} ${tr2("км/с", "km/s")}</strong>
    <p>Q(${species(gas)}) · ±3 ${tr2("суток", "days")}</p>
    ${nearby[i].map((n2) => `<div>${n2.start} · ${esc(n2.instrument)}<br>${amount(n2)} · ${link2(n2)}</div>`).join("") || tr2("Нет точек в этом окне", "No points in this window")}</section>`).join("")}</div></div>
   ${table(days + " · " + day2, [tr2("Объект", "Object"), "TDB", "r · " + au, tr2("Скорость · км/с", "Speed · km/s"), tr2("Минимум до Земли", "Earth minimum") + " · " + au + " · TDB"], comparison)}
   <p>${tr2("У каждого объекта свой нулевой день. Точки и квадраты показывают оценки, треугольники — верхние пределы. Пропуски не заполнены. Показаны основные варианты обработки. Окно ±3 суток отсчитывается от середины интервала UT с округлением вниз до даты.", "Each object has its own day zero. Circles and squares show estimates, triangles upper bounds. Gaps are left blank. Only primary reductions are shown. The ±3 day window uses the midpoint UT date rounded down.")}</p>
   <p>${tr2("Векторы JPL Horizons · интерполяция Эрмита", "JPL Horizons vectors · Hermite interpolation")} · <a href="#compare/chemistry">${tr2("Проверить измерения", "Inspect measurements")} →</a></p>
   <div class="phys-links">${json({ day: day2, gas, method: "JPL Horizons · cubic Hermite · TDB", atDay, earthMinima: earth, windowDays: 3, nearby: nearby.flat(), activity: points })}${files("orbits", "atlas")}</div>`;
    }
    const basis = {
      "none": tr2("Без ±", "No ±"),
      "statistical": tr2("Статистическая", "Statistical"),
      "baseline+1σ": tr2("Фон и 1σ", "Baseline and 1σ"),
      "total;calibration25": tr2("Суммарная · SWAN", "Total · SWAN"),
      "reported": tr2("По статье", "As published"),
      "PSG-fit": tr2("Подгонка PSG · 1σ", "PSG fit · 1σ")
    };
    const budget = (r) => r.error_basis === "none" ? "" : "<br><small>" + basis[r.error_basis] + (r.sigma_systematic ? "<br>" + tr2("В том числе калибровка", "Includes calibration") + " · " + fmt(r.sigma_systematic) : "") + "</small>";
    const filters = {
      object: tr2("Объект", "Object"),
      quantity: tr2("Величина", "Quantity"),
      species: tr2("Компонент", "Component"),
      denominator: tr2("Знаменатель", "Denominator"),
      instrument: tr2("Прибор", "Instrument"),
      aperture: tr2("Апертура / луч", "Aperture / beam"),
      error_basis: tr2("Погрешность", "Uncertainty"),
      version: tr2("Версия работы", "Study version"),
      kind: tr2("Результат", "Result")
    };
    const fields = [...Object.keys(filters), "role", "from", "to", "min", "max"];
    const search2 = () => Object.entries(filters).map(([key, label]) => select(key, label, [
      ["", tr2("Все", "All")],
      ...[...new Set(data.atlas.map((r) => r[key]).filter(Boolean))].sort().map((v) => [v, key === "kind" ? kinds2[v] : key === "error_basis" ? basis[v] : key === "species" ? species(v) : v === "12C/13C" ? "¹²C/¹³C" : v])
    ])).join("") + select("role", tr2("Варианты", "Variants"), [["primary", tr2("Основные", "Primary")], ["", tr2("Все версии", "All versions")], ["alternative", tr2("Другие", "Alternatives")]]) + [["from", tr2("С даты", "From")], ["to", tr2("По дату", "To")], ["min", tr2("От", "Min") + ", " + au], ["max", tr2("До", "Max") + ", " + au]].map(([key, label], i) => `<label>${label}<input id="cmp-${key}" ${i < 2 ? 'type="date"' : 'type="number" step="any" min="0"'}></label>`).join("") + `<button type="reset">${tr2("Сбросить", "Reset")}</button>`;
    function cautions([a, b]) {
      const notes = [];
      if (!b) return tr2("Отметьте две строки для проверки сопоставимости. При смене фильтра выбор сбрасывается.", "Select two rows to check comparability. Changing filters clears the pair.");
      if (a.kind === "interval" || b.kind === "interval") notes.push(tr2("Диапазон уже охватывает варианты фона и их статистические ошибки. У него нет единой σ.", "The envelope includes the baseline choices and their statistical errors. It has no single σ."));
      if ([a, b].some((r) => r.error_basis === "PSG-fit")) notes.push(tr2("У MIRI погрешность подгонки не включает неопределённость скорости газа.", "MIRI fit errors exclude gas speed uncertainty."));
      if (a.source === "C89" && b.source === "C89") notes.push(tr2("Общая абсолютная калибровка SWAN. Её вклад нельзя считать независимым.", "SWAN shares an absolute calibration. Its contribution is correlated."));
      if (a.kind === "missing" || b.kind === "missing") notes.push(tr2("Измерение отсутствует. Подставлять ноль нельзя.", "An observation is missing. Do not fill with zero."));
      if ([a, b].some((r) => ["upper", "lower"].includes(r.kind))) notes.push(tr2("Граница не даёт точного значения. Сохраните направление неравенства.", "A bound has no point estimate. Keep the inequality direction."));
      if (a.quantity !== b.quantity || a.unit !== b.unit) notes.push(tr2("Согласуйте величины и единицы. Проценты делят на 100 для перехода к доле. Для пересчёта потока в Q нужна модель.", "Match quantities and units. Divide percent by 100 for a fraction. Converting flux to Q requires a model."));
      if (a.species !== b.species) notes.push(tr2("Разные компоненты. Для сравнения одного вещества выберите одинаковый носитель. Переход между молекулами требует химической модели.", "Different components. Match the carrier to compare one substance. Converting between molecules needs a chemical model."));
      if (a.denominator !== b.denominator) notes.push(tr2("Сначала выразите отношения через одну опорную молекулу при согласованных апертурах.", "First express both ratios relative to the same molecule at matched apertures."));
      if (a.denominator && a.denominator === b.denominator && a.family === b.family) notes.push(tr2("Общий знаменатель. Для ошибки частного требуется ковариация.", "Shared denominator. Propagating errors requires covariance."));
      if (a.family === b.family) notes.push(tr2("Данные связаны. Версии и обработки одного наблюдения нельзя усреднять как независимые.", "Shared data. Do not average versions and reductions of one observation as independent results."));
      if (a.instrument !== b.instrument || a.aperture !== b.aperture || a.method !== b.method) notes.push(tr2("Сверьте охват комы, метод и отклик прибора.", "Match coma coverage, method and instrumental response."));
      if (a.start !== b.start || a.end !== b.end || a.object !== b.object) notes.push(tr2("Проверьте эпоху, расстояние и фазовый угол для каждого объекта.", "Check the epoch, distance and phase angle of each object."));
      return notes.join(" ") || tr2("Поля согласованы. Проверьте общие систематические ошибки в первоисточниках.", "Fields match. Check the papers for shared systematics.");
    }
    function exportRows(rows, pair) {
      const filters2 = Object.fromEntries(fields.map((key) => [key, val(key)]));
      const meta2 = { release: archive.version, filters: JSON.stringify(filters2), pair: pair.map((r) => r.id).join("|") };
      const quote = (s) => '"' + s.replaceAll('"', '""') + '"';
      const csv = [[...Object.keys(meta2), ...Object.keys(data.atlas[0])], ...rows.map((r) => [...Object.values(meta2), ...Object.values(r)])];
      elem("exports").innerHTML = rows.length ? json({ filters: filters2, pair: pair.map((r) => r.id), rows }) + download("csv", csv.map((line) => line.map(quote).join(",")).join("\r\n") + "\r\n") : "";
      elem("warning").innerHTML = pair.map((r) => `<b>${esc(r.id)} · ${measure(r)} · ${amount(r)}</b><br>`).join("") + cautions(pair);
    }
    function observations2() {
      const invalid = val("from") && val("to") && val("from") > val("to") || val("min") && val("max") && +val("min") > +val("max") || !elem("min").validity.valid || !elem("max").validity.valid;
      const rows = invalid ? [] : data.atlas.filter((r) => [...Object.keys(filters), "role"].every((k) => !val(k) || r[k] === val(k)) && (!val("from") || r.end >= val("from")) && (!val("to") || r.start <= val("to")) && (!val("min") || +r.r_max >= +val("min")) && (!val("max") || +r.r_min <= +val("max")));
      status(invalid ? tr2("Проверьте границы диапазонов", "Check the range boundaries") : tr2("Строк в выборке", "Matching rows") + " · " + rows.length + " / " + data.atlas.length);
      const result = elem("result");
      result.innerHTML = `<div id="cmp-exports" class="phys-links"></div><div id="cmp-warning" role="status"></div>`;
      if (!rows.length) {
        result.innerHTML += tr2("Измените фильтры или сбросьте выбор.", "Change filters or reset the selection.");
        return;
      }
      result.innerHTML += table(
        tr2("Даты UT · совпадение по пересечению интервалов", "UT dates · intervals match on overlap"),
        [
          tr2("Пара", "Pair"),
          tr2("Объект", "Object") + " · UT",
          filters.quantity,
          filters.kind,
          filters.instrument + " · " + filters.aperture,
          tr2("Метод · версия", "Method · version"),
          tr2("Источник", "Source")
        ],
        rows.map((r) => [
          `<input type="checkbox" value="${esc(r.id)}" aria-label="${tr2("Сравнить", "Compare")} ${esc(r.id)}">`,
          `<b>${r.object}</b> · ${interval(r.r_min, r.r_max)} ${au}<br>${interval(r.start, r.end)}${r.ut ? " " + r.ut : ""}`,
          measure(r),
          amount(r) + budget(r),
          `${esc(r.instrument)}<br>${esc(r.aperture)}`,
          `${esc(r.method)} ${r.phase_deg ? r.phase_deg + "° " + r.flag : ""}<br>${esc(r.version)}${r.role === "alternative" ? " · " + tr2("вариант", "alternative") : ""}`,
          link2(r)
        ])
      );
      const boxes = Array.from(result.querySelectorAll("input"));
      function check() {
        const pair = rows.filter((_, i) => boxes[i].checked);
        boxes.forEach((b) => b.disabled = pair.length === 2 && !b.checked);
        exportRows(rows, pair);
      }
      boxes.forEach((b) => b.onchange = check);
      check();
    }
    function dust() {
      const byArea = val("weight") === "area", field2 = byArea ? "area_relative" : "count_relative";
      const curves = ["100", "1000"].map((m) => ({ label: m, points: data.dust.filter((r) => r.mode_um === m).map((r) => [Math.log10(+r.radius_um), +r[field2]]) }));
      return `<div class="cmp-flight"><div>${legend(["0.1 mm", "1 mm"])}
   ${plot(byArea ? "a² dn/da · relative" : "dn/da · relative", "log₁₀(a / μm)", [1, 2, 3, 4], [0, 0.25, 0.5, 0.75, 1], curves)}
   ${legend(["V", "R", "I"])}
   ${plot(
        tr2("Поляризация Pᵣ, %", "Polarisation Pᵣ, %"),
        tr2("Фазовый угол, °", "Phase angle, °"),
        [18, 21, 24, 27, 30],
        [-2, 0, 2, 4, 5],
        ["V", "R", "I"].map((label) => ({ label, points: data.polarimetry.filter((r) => r.band === label).map((r) => [+r.phase_deg, +r.Pr_pct]).sort((a, b) => a[0] - b[0]) })),
        28.2
      )}</div>
   <div>${table(
        tr2("Интерполяция при 28,2°", "Interpolation at 28.2°"),
        [tr2("Фильтр", "Band"), "α (°)", "Pᵣ (%)"],
        data.phase.map((r) => [r.band, interval(r.from_deg, r.to_deg), num2(+r.Pr_interpolated_pct, 2)])
      )}
   <p>${tr2("ALMA наблюдала 3 декабря 2019 года. Для этого угла интерполированы более поздние измерения VLT. Линии соединяют наблюдения одного фильтра. Для I одно наблюдение отмечено b.", "ALMA observed on 3 December 2019. Later VLT data are interpolated at that angle. Lines join observations in one filter. One endpoint in I has flag b.")}</p>
   <p>${tr2("Мода 1 мм лучше описывает миллиметровый спектр. Взвешивание по площади сдвигает максимум к 2,332 мм. Для вывода о поляризации нужна модель рассеяния.", "The 1 mm mode fits the millimetre spectrum better. Area weighting shifts its peak to 2.332 mm. Predicting polarisation requires a scattering model.")}</p>
   <a href="https://arxiv.org/pdf/2104.13545v1#page=12">Yang et al. · S1 ↗</a> · <a href="https://www.nature.com/articles/s41467-021-22000-x#Tab1">Bagnulo et al. ↗</a></div></div>
   ${table("VLT/FORS2", ["UT", "α (°)", tr2("Фильтр", "Band"), "Pᵣ (%)", tr2("Пометка", "Flag")], data.polarimetry.map((r) => [r.date + " " + r.ut, r.phase_deg, r.band, r.Pr_pct + " ± " + r.error_pct, r.flag || "—"]))}
   <p>${tr2("a — часть экспозиций отброшена из-за звезды. b — плохое качество изображения и плотное звёздное поле.", "a — exposures lost to a star. b — poor seeing in a crowded field.")}</p>
   <div class="phys-links">${json({ field: field2, method: "Divine · linear radius", phase: data.phase, polarimetry: data.polarimetry, dust: data.dust })}${files("phase", "dust", "polarimetry")}</div>`;
    }
    function profiles() {
      const j = +val("sector"), theta = -172.5 + 15 * j;
      elem("sector").setAttribute("aria-valuetext", num2(theta) + "°");
      elem("readout").textContent = num2(theta) + "°";
      const curves = ["H2O", "CO2", "dust"].map((label) => ({ label, points: data.miri.filter((r) => r.species === label).map((r) => [+r.azimuth_deg, +r.relative]) }));
      const water = ["miri-water1", "swan-15"].map((key) => data.atlas.find((r) => r.id === key));
      return `${legend(curves.map((c) => species(c.label) + " · " + num2(c.points[j][1])))}
   ${plot(tr2("Относительная яркость", "Relative brightness"), tr2("Азимут от севера к востоку, °", "Azimuth east of north, °"), [-180, -90, 0, 90, 180], [0.5, 0.6, 0.7, 0.8, 0.9, 1], curves, theta)}
   <p>${tr2("Кольцо радиусом 0,8–1,5″. У каждой кривой свой максимум. Вода измерена 16 декабря 2025 года, CO₂ и пыль — 27 декабря. Максимумы секторов приходятся на −52,5° для воды и пыли и −82,5° для CO₂. Разницу нельзя однозначно приписать химии.", "Annulus at radii 0.8–1.5″. Each curve has its own peak. Water was observed on 16 December 2025, CO₂ and dust on 27 December. Water and dust peak at −52.5°, CO₂ at −82.5°. Chemistry alone cannot be inferred from this offset.")}
   <a href="https://arxiv.org/pdf/2601.22034v2#page=14">MIRI · ${tr2("Рисунок", "Fig.")} 7 ↗</a></p>
   ${table(tr2("Вода · 16 декабря 2025", "Water · 16 December 2025"), [filters.instrument, filters.aperture, "Q(H₂O)", tr2("Источник", "Source")], water.map((r) => [r.instrument, r.aperture, amount(r), link2(r)]))}
   <p>${tr2("Оценка SWAN выше в 2,99 раза. MIRI выделяет кольцо радиусом около 1300–1960 км. SWAN регистрирует водород на масштабах миллионов километров с запаздыванием. Делением этих величин нельзя измерить долю воды от удалённых зёрен.", "SWAN gives a rate 2.99 times higher. MIRI samples a ring at about 1300–1960 km. SWAN detects hydrogen on scales of millions of kilometres with a time lag. Their quotient cannot measure the water fraction from distant grains.")}</p>
   <div class="phys-links">${json({ method: "C106 Fig. 7 · 15° sectors · separate peak normalisation", theta, profile: data.miri, water })}${files("miri")}</div>`;
    }
    const questions = [
      [
        "1I",
        tr2("Какой газ мог остаться незамеченным?", "Which gas could have escaped detection?"),
        tr2("Spitzer ограничил поток в одном канале. Две конверсии в Q(CO) различаются в сто раз. Для оценки отдачи нужны время жизни молекул, скорость истечения и геометрия струи. Данных о D/H здесь нет.", "Spitzer constrained one band. Two conversions to Q(CO) differ by a factor of 100. Recoil depends on lifetimes, outflow speed and jet geometry. No D/H measurement is available here."),
        "claim/co-revised"
      ],
      [
        "2I",
        tr2("Могут ли одни зёрна объяснить оба сигнала?", "Can the same grains explain both signals?"),
        tr2("У 13 из 60 смесей знак поляризации в V при 18,06° отрицательный. Но даже лучшая по сумме квадратов модель плохо воспроизводит оптическую серию. Как повлияют форма и распределение состава?", "13 of 60 mixtures give negative V polarisation at 18.06°. Even the lowest-scoring model fits the optical series poorly. How would grain shapes and material mixtures change it?"),
        "compare/reduction"
      ],
      [
        "3I",
        tr2("Какая часть воды образуется вдали от ядра?", "How much water comes from extended sources?"),
        tr2("Для MIRI сходный профиль дают насыщение линий у ядра и высвобождение воды вдали от него. Ноябрьская нормировка SWAN даёт медианную ошибку 58,2% в декабре при степенной истории и радиусе 5 млн км. Нужна совместная проверка по отдельным линиям и сенсорам.", "Line saturation and extended water release can give similar MIRI profiles. A November scale misses December SWAN rates by a median absolute 58.2% with a power-law history and a 5 million km radius. Separate lines and sensors could help distinguish the cases."),
        "compare/reduction"
      ],
      [
        "3I",
        tr2("Почему расходятся числа в одной статье?", "Why do figures in one paper disagree?"),
        tr2("В таблице 1 Roth и соавторов для 23 декабря CO₂/H₂O = 1,03 ± 0,08. Частное из §4.1 равно 42,4/44,4 ≈ 0,955. До уточнения используем таблицу и сохраняем обе версии. Для второй оценки неизвестна ковариация.", "Roth et al. Table 1 gives CO₂/H₂O = 1.03 ± 0.08 on 23 December. Section 4.1 implies 42.4/44.4 ≈ 0.955. We use the table and retain both pending clarification. The second estimate lacks a covariance."),
        "read/comparison"
      ]
    ];
    const studies = {
      carbon: tr2("Изотопы углерода", "Carbon isotopes"),
      methane: tr2("Метан · четыре редакции", "Methane · four editions"),
      co: tr2("Спектр CO", "CO spectrum"),
      water: tr2("Вода · MIRI и SWAN", "Water · MIRI and SWAN"),
      dust: tr2("Пыль · ALMA и VLT", "Dust · ALMA and VLT")
    };
    const reductions = {
      maps: tr2("Карты SOHO/SWAN", "SOHO/SWAN maps"),
      beam: tr2("Размытие MIRI", "MIRI blurring"),
      masks: tr2("Веса и маски метана", "Methane weights and masks"),
      grains: tr2("Смеси пыли 2I", "2I dust mixtures"),
      clock: tr2("Время JWST", "JWST timing"),
      ring: tr2("Кольцо NIRSpec", "NIRSpec annulus")
    };
    const retrievals = {
      temperature: tr2("Карта воды", "Water map"),
      ratio23: tr2("CO₂ и вода", "CO₂ and water"),
      isotopes: tr2("Дейтерий в метане", "Deuterium in methane"),
      star: tr2("Звезда и кома", "Star and coma"),
      hydrogen: tr2("Водород SWAN", "SWAN hydrogen"),
      cluster: tr2("Агрегаты пыли 2I", "2I dust aggregates")
    };
    const calibrations = {
      blocks: tr2("Две обработки JWST", "Two JWST reductions"),
      visits: tr2("Пять визитов", "Five visits"),
      influence: tr2("Метан по каналам", "Methane channels"),
      depth: tr2("Линии MIRI", "MIRI lines"),
      scan: tr2("SWAN · архив 2.10", "SWAN · 2.10 archive"),
      precision: tr2("Поляризация 2I", "2I polarisation")
    };
    const validation = {
      noise: tr2("Прогноз шума", "Noise prediction"),
      gls: tr2("Вода и корреляции", "Water and correlations"),
      crossvisit: tr2("Перенос между визитами", "Across visits"),
      masking: tr2("Линии в полосе воды", "Water band masks"),
      uvfield: tr2("Поля и лучи SWAN", "SWAN fields and rays"),
      swanfit: tr2("Соседи и прогноз SWAN", "SWAN field prediction"),
      swanhistory: tr2("Отклик SWAN по годам", "SWAN response over time"),
      lyalpha: tr2("Вода и шкала Lyα", "Water and the Lyα scale"),
      strips: tr2("Два луча 2I", "2I beam pair"),
      throughput: tr2("Стандарты FORS2", "FORS2 standards"),
      aperture: tr2("Апертура кометы 2I", "2I comet aperture"),
      skyboxes: tr2("Фон кометы 2I", "2I sky selection"),
      lebedev: tr2("Тетраэдр · углы", "Tetrahedron · angles"),
      "tetra-runs": tr2("Тетраэдр · повороты", "Tetrahedron · rotations"),
      "tetra-sizes": tr2("Тетраэдр · радиусы", "Tetrahedron · radii"),
      "tetra-area": tr2("Тетраэдр · доля", "Tetrahedron · fraction"),
      fors2: tr2("Отклик FORS2", "FORS2 response"),
      wavelengths: tr2("Сетка длин волн 2I", "2I wavelength grid"),
      radii: tr2("Радиусы пыли 2I", "2I dust radii"),
      scrambles: tr2("Восемь серий 2I", "Eight runs for 2I"),
      axis: tr2("Ось цепочки 2I", "2I chain axis"),
      fractions: tr2("Доли в двух полосах 2I", "2I fractions in both bands"),
      orientations: tr2("Ориентации частиц 2I", "2I particle orientations"),
      admixture: tr2("Доля агрегатов 2I", "2I aggregate fraction"),
      ethane: tr2("Этан в спектре CH₃D", "Ethane in the CH₃D spectrum"),
      dispersion: tr2("Шкала NIRSpec", "NIRSpec dispersion"),
      methane17: tr2("Чувствительность D/H", "D/H sensitivity"),
      precision23: tr2("CO₂/H₂O и округление", "CO₂/H₂O and rounding"),
      lines: tr2("Совмещение линий", "Line registration"),
      standards: tr2("Прогноз SWAN", "SWAN predictions"),
      exposures: tr2("Экспозиции MIRI", "MIRI exposures"),
      footprint: tr2("Общее поле MIRI", "Shared MIRI field"),
      response: tr2("Ширина линий MIRI", "MIRI line width"),
      excitation: tr2("Тушение в коме", "Coma quenching"),
      filters: tr2("Полосы VLT", "VLT passbands")
    };
    const systematics = {
      kernels: tr2("Построение кубов JWST", "JWST cube construction"),
      shifts: tr2("Сдвиг примесей", "Contaminant shifts"),
      seasons: tr2("Сезоны и датчики SWAN", "SWAN seasons and detectors"),
      transport: tr2("Скорость и поглощение", "Velocity and absorption"),
      neighbors: tr2("Соседние линии", "Nearby transitions"),
      sampling: tr2("Размеры и состав пыли", "Dust sizes and composition")
    };
    const repeats = {
      timing: tr2("Время SWAN и Солнце", "SWAN and the Sun"),
      stars: tr2("Опорные звёзды", "Reference stars"),
      pointings: tr2("Четыре положения JWST", "Four JWST pointings"),
      edge: tr2("Край маски метана", "Methane mask edge"),
      fluor: tr2("Смеси линий MIRI", "MIRI blends"),
      orders: tr2("Пыль и ориентация", "Dust orientation")
    };
    const analysisMode = mode === "reduction" || mode === "retrieval" || mode === "calibration" || mode === "repeat" || mode === "systematics" || mode === "validation";
    const menu = mode === "validation" ? validation : mode === "systematics" ? systematics : mode === "repeat" ? repeats : mode === "calibration" ? calibrations : mode === "retrieval" ? retrievals : mode === "reduction" ? reductions : studies;
    const auditFields = () => select("study", tr2("Проверка", "Study"), Object.entries(menu)) + '<div id="cmp-settings"></div>';
    function configureStudy() {
      const list = (key, label, values) => select(key, label, values.map((s) => [s, s]));
      const centering = select("centering", tr2("Центр", "Centre"), [["profile", tr2("По профилю", "Fitted profile")], ["integer", tr2("С округлением", "Rounded")], ["alternate", tr2("Другая полоса", "Alternate band")]]);
      const anchor = select("anchor", tr2("Центр отсчёта", "Registration"), [["peak", tr2("По континууму", "Continuum")], ["track", tr2("По FITS", "FITS position")]]);
      const model = select("model", tr2("Ошибки", "Noise model"), [["joint", tr2("Совместная", "Joint")], ["clean", tr2("Без повторных пиков при обучении", "Peaks removed in training")], ["diagonal", tr2("Диагональная", "Diagonal")]]);
      const widths = ["0.75", "0.55", "0.65", "0.85", "0.95"];
      const sensors = [["1", "SU+Z"], ["-1", "SU−Z"]];
      const starChoice = select("field", tr2("Звезда", "Star"), [["10Lac", "10 Lac"], ["EtaUMa", "η UMa"]]);
      const trials = [["aperture/0", tr2("Апертура 2°", "2° aperture")], ...["flat", "raw"].flatMap((k) => widths.map((w) => [
        k + "/" + w,
        (k === "raw" ? tr2("Исходные", "Raw") : tr2("С выравниванием", "Pixel corrected")) + " · σ " + num2(+w) + "°"
      ]))];
      const choices = {
        ...forsChoices(tr2, select),
        ...dustChoices(tr2, num2, select),
        crossvisit: select("target", tr2("Визиты", "Visits"), [["71", "007 → 071"], ["72", "007 → 072"], ["73", "007 → 073"], ["74", "007 → 074"], ["6", tr2("005 → 006 · фон", "005 → 006 · sky")]]) + select("part", tr2("Диапазон", "Band"), [["test", tr2("Контрольный", "Test")], ["train", tr2("Как при обучении", "Training wavelengths")], ["lines", tr2("Полоса линий", "Line band")]]) + model + select("measure", tr2("Масштаб", "Scaling"), [["calibrated", tr2("По опорному визиту", "From reference visit")], ["raw", tr2("Без поправки", "Unscaled")]]),
        masking: model + select("quantity", tr2("Показатель", "Quantity"), [["Q27", "Q · 10²⁷ s⁻¹"], ["opr", "OPR"], ["T_K", "T · K"], ["chi2_red", "χ²ν"]]),
        uvfield: starChoice + list("epoch", tr2("Год", "Year"), ["2020", "2015", "2025"]) + select("sensor", tr2("Датчик", "Sensor"), sensors) + select("band", tr2("Полоса TD-1", "TD-1 band"), [["1565", num2(156.5) + " nm"], ["1965", num2(196.5) + " nm"]]),
        swanfit: starChoice + select("sigma", tr2("Ширина σ", "Width σ"), widths.map((w) => [w, num2(+w) + "°"])) + select("pixels", tr2("Элементы датчика", "Detector pixels"), [["flat", tr2("С выравниванием", "Pixel corrected")], ["raw", tr2("Исходные", "Raw")]]) + select("band", tr2("Модель соседей", "Neighbour model"), [["uv1565", num2(156.5) + " nm"], ["uv1965", num2(196.5) + " nm"]]),
        swanhistory: select("trial", tr2("Метод", "Method"), trials),
        lyalpha: select("scale", tr2("Шкала Lyα", "Lyα scale"), [["paper/0", tr2("По статье", "Paper") + " · 3.2 / 4.1"], ["map/0", tr2("Исходная карта", "Original map")], ...trials]) + select("sun", tr2("Солнечный поток", "Solar flux"), [["EXIS", "EXIS"], ["LYRA", "LYRA"], ["scaled", tr2("LYRA с поправкой", "Rescaled LYRA")]]),
        ethane: select("block", tr2("Каналы CH₃D", "CH₃D channels"), Array.from({ length: 11 }, (_, i) => [String(100 - i * 10), 100 - i * 10 + "–" + (109 - i * 10)])),
        dispersion: select("profile", tr2("Подгонка линий", "Line fit"), [
          ["linear", tr2("Линейный фон", "Linear baseline") + " · ±3.4 nm"],
          ["wide", tr2("Широкое окно", "Wide window") + " · ±4 nm"],
          ["curve", tr2("Квадратичный фон", "Quadratic baseline")],
          ["weighted", tr2("Веса по ошибкам", "Error weights")]
        ]),
        methane17: select("input", tr2("Вход CH₃D", "CH₃D input"), [
          ["archive", tr2("Архив", "Archive")],
          ["flux", tr2("Поток из кода", "Notebook flux")],
          ["sigma", tr2("Ошибки из кода", "Notebook errors")],
          ["both", tr2("Оба из кода", "Both from notebook")]
        ]) + select("mask", tr2("Маска", "Mask"), [["soft", tr2("Веса архива", "Archive weights")], ["cut", tr2("Убрать подавленные", "Drop suppressed")], ["edge", tr2("Убрать также край", "Also drop edge")]]) + list("degree", tr2("Степень фона", "Baseline degree"), ["2", "3", "4"]),
        precision23: select("units", tr2("Шкала", "Units"), [["percent", tr2("Проценты", "Percent")], ["fraction", tr2("Отношение", "Ratio")]]),
        footprint: anchor + list("feature", "λ · μm", ["6.391", "6.049", "6.117", "6.185", "6.345", "6.492"]) + select("blank", tr2("Фон", "Sky"), [["both", tr2("Средний", "Mean")], ["first", "1"], ["second", "2"], ["none", tr2("Без вычитания", "None")]]),
        response: anchor + list("temp", "T · K", ["10", "15", "20", "30", "40"]) + select("lsf", tr2("Ширина", "Width"), [["nebula", "H I · 1.854 nm"], ["low", "H I · 1.751 nm"], ["high", "H I · 1.899 nm"], ["free", tr2("По комете", "Comet fit")]]) + select("region", tr2("Апертура", "Aperture"), [["ring", tr2("Кольцо", "Annulus")], ["core", tr2("Центр", "Core")]]),
        excitation: select("rate", tr2("Тушение, см³/с", "Quenching, cm³/s"), [["1e-09", "10⁻⁹"], ["1e-10", "10⁻¹⁰"], ["0", "0"]]) + select("nodes", tr2("Узлы вдоль луча", "Line of sight nodes"), [["128", "128"], ["64", "64"]]),
        noise: select("sample", tr2("Участок спектра", "Spectral interval"), [["test", "2.525–2.560 μm"], ["train", "2.480–2.515 μm"]]),
        gls: select("weight", tr2("Модель шума", "Noise model"), [["joint", tr2("Совместная", "Joint")], ["separable", tr2("Разделимая", "Separable")], ["diagonal", tr2("Независимая", "Independent")]]),
        lines: list("excitation", "T · K", ["34", "27", "41"]) + list("fwhm", "FWHM · nm", ["1.32", "1.2", "1.44"]) + list("poly", tr2("Степень фона", "Baseline degree"), ["3", "2"]),
        standards: select("unit", tr2("Датчик", "Sensor"), [["1", "SU+Z"], ["-1", "SU−Z"]]) + list("year", tr2("Год", "Year"), ["2020", "2015", "2025"]) + select("tilt", tr2("Наклон отклика", "Response tilt"), [["0", "0"], ["-0.25", "−25%"], ["0.25", "+25%"]]),
        exposures: list("feature", "λ · μm", ["6.391", "6.049", "6.117", "6.185", "6.345", "6.492"]) + select("blank", tr2("Фон", "Sky"), [["both", tr2("Средний", "Mean")], ["first", "1"], ["second", "2"], ["none", tr2("Без вычитания", "None")]]) + select("centre", tr2("Сдвиг центра", "Centre offset"), [["base", "0"], ["right", "+x"], ["left", "−x"], ["up", "+y"], ["down", "−y"]]),
        filters: select("grid", tr2("Порядок / радиусы", "Order / radii"), [["10/9", "10 / 9"], ["10/5", "10 / 5"], ["8/5", "8 / 5"]]) + list("angles", tr2("Ориентации", "Rotations"), ["256", "128"]) + select("dustpart", tr2("Доля площади", "Area share"), [["0.5", "50%"], ["0.2", "20%"], ["0.05", "5%"]]),
        kernels: select("kernel", tr2("Интерполяция", "Interpolation"), [["drizzle", "Drizzle"], ["emsm", "EMSM"], ["msm", "MSM"]]) + select("kind", tr2("Корреляция", "Correlation"), [["both", tr2("Пространство и спектр", "Spatial and spectral")], ["diagonal", tr2("Без связи", "Independent")], ["space", tr2("Пространство", "Spatial")], ["spectrum", tr2("Спектр", "Spectral")]]),
        shifts: select("species", tr2("Сдвигать", "Shift"), [["all", tr2("Все примеси", "All contaminants")], ["CH3OH", "CH₃OH"], ["H2CO", "H₂CO"], ["OH", "OH"]]) + select("interpolation", tr2("Метод", "Method"), [["linear", tr2("Линейный", "Linear")], ["pchip", "PCHIP"]]),
        seasons: select("unit", tr2("Датчик", "Sensor"), [["1", "SU+Z"], ["-1", "SU−Z"]]) + list("year", tr2("Год", "Year"), ["2025", "2015"]) + list("detector", tr2("Элемент", "Pixel"), Array.from({ length: 25 }, (_, i) => String(i))) + select("tilt", tr2("Наклон отклика", "Response tilt"), [["0", "0"], ["-0.25", "−25%"], ["0.25", "+25%"]]),
        transport: list("speed", "b · km/s", ["0.3", "0.15", "0.6"]) + list("birth", tr2("Масштаб, км", "Scale, km"), ["0", "500", "2000"]),
        neighbors: list("cold", "T · K", ["10", "50", "100"]) + list("resolution", tr2("Ширина, нм", "FWHM, nm"), ["2", "1.8", "2.2"]) + select("wings", tr2("Профиль", "Profile"), [["G", tr2("Гауссов", "Gaussian")], ["wings", tr2("С крыльями", "With wings")]]),
        sampling: select("carbonvol", tr2("Графит", "Graphite"), [["0", "0%"], ["0.25", "25%"]]) + select("quadrature", tr2("Веса", "Weights"), [["interval", tr2("По ширине интервала", "Interval width")], ["nodes", tr2("По узлам", "Discrete nodes")]]) + select("dustpart", tr2("Доля площади", "Area share"), [["0.5", "50%"], ["0.2", "20%"], ["0.05", "5%"]]),
        timing: select("solar", tr2("Солнечный ряд", "Solar series"), [["EXIS", "GOES-18"], ["LYRA", "PROBA2 / LYRA"], ["scaled", tr2("LYRA с поправкой масштаба", "Rescaled LYRA")]]) + select("kappa", "κ", [["adjusted", num2(1.28)], ["Q28", "1"]]),
        stars: select("sensor", tr2("Датчик", "Sensor"), [["both", tr2("Оба", "Both")], ["1", "SU+Z"], ["-1", "SU−Z"]]),
        pointings: centering + select("quantity", tr2("Величина", "Quantity"), [["T_K", "T · K"], ["opr", "OPR"], ["Q27", "Q · 10²⁷ s⁻¹"]]),
        edge: centering + list("point", tr2("Визит", "Visit"), ["7", "71", "72", "73", "74"]),
        fluor: list("lsf", tr2("Ширина, нм", "FWHM, nm"), ["2", "1.8", "2.2"]) + select("halo", tr2("Источник воды", "Water release"), [["nucleus", tr2("У ядра", "Nucleus")], ["km500", "500 km"], ["km2000", "2 000 km"]]),
        orders: select("geometry", tr2("Форма", "Shape"), [["tetra", tr2("Тетраэдр", "Tetrahedron")], ["chain", tr2("Цепочка", "Chain")]]) + select("mixture", tr2("Радиусы, мкм", "Radii, μm"), [["extended", "0.08–0.28"], ["previous", "0.08–0.20"], ["single_size", "0.28"]]) + select("portion", tr2("Доля площади", "Area share"), [["0.5", "50%"], ["0.2", "20%"], ["0.05", "5%"]]),
        blocks: select("quantity", tr2("Величина", "Quantity"), [["T_K", "T · K"], ["opr", "OPR"], ["Q27", "Q · 10²⁷ s⁻¹"]]) + list("block", tr2("Сторона блока · 0,1″", "Block side · 0.1″"), ["4", "1", "2", "6"]),
        visits: list("poly", tr2("Степень фона", "Baseline degree"), ["2", "3"]) + select("thin", "CO₂", [["0", tr2("С поглощением", "With opacity")], ["1", tr2("Тонкий слой", "Optically thin")]]),
        influence: select("floor", tr2("Добавка к ошибке", "Added uncertainty"), [["0", "0%"], ["0.02", "2%"], ["0.05", "5%"]]) + select("rank", tr2("Сортировка", "Rank by"), [["delta_pp", "|Δ D/H|"], ["share", "χ²"]]),
        depth: list("rho", "ρ · ″", ["0.25", "1.25"]) + list("width", "b · km/s", ["0.3", "0.15", "0.6"]),
        scan: list("goes", "GOES", ["18", "19"]) + select("lag", tr2("Солнечная долгота", "Solar longitude"), [["0", tr2("Без сдвига", "No shift")], ["1", tr2("Со сдвигом", "Shifted")]]) + select("scale", "κ", [["adjusted", num2(1.28)], ["Q28", "1"]]),
        precision: select("geometry", tr2("Форма", "Shape"), [["tetra", tr2("Тетраэдр", "Tetrahedron")], ["chain", tr2("Цепочка", "Chain")]]) + select("graphite", tr2("Графит", "Graphite"), [["0", "0%"], ["0.25", "25%"]]) + select("fraction", tr2("Доля площади малых", "Small grain area"), [["0.05", "5%"], ["0.2", "20%"], ["0.5", "50%"]]),
        temperature: select("layer", tr2("Карта", "Map"), [["T_K", tr2("Температура, К", "Temperature, K")], ["opr", tr2("Орто / пара", "Ortho / para")], ["N18", "N · 10¹⁸ m⁻²"]]) + select("model", tr2("Расчёт по зонам", "Zone model"), [["base", tr2("С поглощением", "With opacity")], ["thin", tr2("Тонкий слой", "Optically thin")], ["cubic", tr2("Кубический фон", "Cubic baseline")], ["raw", tr2("Без сдвига", "No shift")]]),
        ratio23: list("poly", tr2("Степень фона", "Baseline degree"), ["2", "3"]) + select("heat", "T (H₂O) · K", [[data.quotient[1].T_water, num2(+data.quotient[1].T_water)], ["10", "10"], ["17", "17"]]) + select("opacity", "CO₂", [["0", tr2("С поглощением", "With opacity")], ["1", tr2("Тонкий слой", "Optically thin")]]),
        isotopes: select("error", tr2("Добавка к ошибке", "Added uncertainty"), [["all", tr2("Все", "All")], ["0", "0%"], ["0.02", "2%"], ["0.05", "5%"]]),
        star: list("release", tr2("Масштаб выделения, км", "Release scale, km"), ["0", "500", "2000", "10000"]),
        hydrogen: select("source", tr2("Выход воды", "Production"), [["power", tr2("Степенной закон", "Power law")], ["steady", tr2("Постоянный", "Constant")]]) + select("process", tr2("Расчёт Q", "Q model"), [["kappa", tr2("Давление и κ", "Pressure and κ")], ["pressure", tr2("Давление", "Pressure")], ["swings", tr2("Эффект Свингса", "Swings effect")], ["fixed", tr2("Центр линии", "Line centre")], ["middle", tr2("Середина и κ", "Midpoint and κ")]]),
        cluster: select("shape", tr2("Геометрия", "Geometry"), [["tetra", tr2("Тетраэдр", "Tetrahedron")], ["chain", tr2("Цепочка", "Chain")], ["single", tr2("Сфера", "Sphere")]]) + list("fine", tr2("Доля площади", "Area fraction"), ["0.05", "0.01", "0.2", "0.5", "0.8"]),
        maps: list("aperture", tr2("Радиус, млн км", "Radius, million km"), ["5", "4", "6"]) + select("history", tr2("Источник", "Source"), [["power", tr2("Степенной", "Power law")], ["steady", tr2("Постоянный", "Constant")]]) + list("map-date", tr2("Показать поле", "Show field"), data.signal.filter((r) => r.radius_km === "5000000").map((r) => r.date)),
        beam: select("epoch", tr2("Дата", "Date"), [["6", "2025-12-16"], ["15", "2025-12-27"]]) + list("tau", tr2("Толщина τ при 0,25″", "Opacity τ at 0.25″"), ["0", "0.3", "1", "3"]),
        masks: list("order", tr2("Степень фона", "Baseline degree"), ["2", "3", "4"]),
        grains: list("void", tr2("Доля пустот", "Void fraction"), ["0", "0.4", "0.7"]) + list("median", tr2("Медиана, мкм", "Median, μm"), ["0.2", "0.1", "0.4", "0.8"]),
        ring: list("polynomial", tr2("Степень фона", "Baseline degree"), ["2", "3"]) + select("offset", tr2("Сдвиг центра · 0,1″", "Centre shift · 0.1″"), [["0,0", tr2("Без сдвига", "Centred")], ["-1,0", "−x"], ["1,0", "+x"], ["0,-1", "−y"], ["0,1", "+y"]]),
        clock: "",
        carbon: select("carrier", tr2("Молекула", "Carrier"), [["CO2", "CO₂"], ["CO", "CO"]]),
        methane: select("degree", tr2("Порядок полинома", "Polynomial order"), ["2", "3", "4"].map((s) => [s, s])),
        co: select("co-source", tr2("Извлечение", "Extraction"), [["median_mJy", tr2("Медиана пяти", "Median of five")], ...["o007", "o071", "o072", "o073", "o074"].map((s) => [s, s])]),
        water: select("visit", tr2("Наблюдение", "Observation"), [["6", "2025-12-16 · 1C"], ["15", "2025-12-27 · 1B"]]) + select("length", tr2("Длина источника", "Release scale") + " · km", ["0", "500", "2000", "10000", "50000"].map((s) => [s, s])),
        dust: select("radius", tr2("Мода", "Mode") + " · μm", [["1000", "1000"], ["100", "100"]]) + select("k", "k", ["0.1", "0.03", "0.3"].map((s) => [s, s]))
      };
      elem("settings").innerHTML = choices[val("study")];
    }
    function audit() {
      const study = val("study");
      const folder = ["lebedev", "tetra-runs", "tetra-sizes", "tetra-area"].includes(study) ? "tetra" : ["strips", "throughput", "aperture", "skyboxes"].includes(study) ? "fors" : ["radii", "scrambles", "axis", "fractions"].includes(study) ? "radii" : ["fors2", "wavelengths", "orientations", "admixture"].includes(study) ? "bands" : ["uvfield", "swanfit", "swanhistory", "lyalpha"].includes(study) ? "swan" : ["ethane", "dispersion", "methane17"].includes(study) ? "methane" : ["crossvisit", "masking", "precision23"].includes(study) ? "transfer" : ["footprint", "response", "excitation"].includes(study) ? "miri" : analysisMode ? mode : "audit";
      const refs = "https://github.com/bormaxi8080/ouamuamua/blob/main/data/" + folder + "/README.md";
      const options = Object.fromEntries([...elem("settings").querySelectorAll("select")].map((el) => [el.id.slice(4), el.value]));
      const metric = (name, value2) => `<div><span>${name}</span><strong>${value2}</strong></div>`;
      const report2 = (title2, body, rows, sources, links) => {
        const labels2 = [...elem("settings").querySelectorAll("select")].map((el) => (analysisMode ? el.labels?.[0]?.firstChild?.textContent + " — " : "") + el.selectedOptions[0].text);
        status([menu[study], ...labels2].join(" · "));
        return `<h2>${title2}</h2>${body}<div class="phys-links">${links}<a href="${refs}">${tr2("Методика", "Methods")} ↗</a>
    ${json({ study, options, rows, sources, folder, methods: refs, ...study === "maps" ? { field: data.fields.filter((r) => r.date === options["map-date"]) } : {} })}
    ${sources.map((s) => `<a download href="data/${folder}/${s}.csv">${s}.csv ↓</a>`).join("")}</div>`;
      };
      function skyMap(row2, field2) {
        const { lon, lat, delta } = row2;
        const radius = Math.atan(+row2.radius_km / (1495978707e-1 * +delta)) * 180 / Math.PI * 22;
        const cx = (5 + +lon - Math.floor(+lon)) * 22;
        const cy = (6 - +lat + Math.floor(+lat)) * 22;
        const colors = ["#3772bd", "#305988", "#263c58", "#182535", "#4b4528", "#98702e", "#feba4a", "#fff8ba"];
        const limits = [-30, -15, -5, 5, 15, 30, 60];
        const keys = "m5 m4 m3 m2 m1 center p1 p2 p3 p4 p5".split(" ");
        const pixels = field2.flatMap((r) => keys.map((k, i) => {
          const y = (5 - +r.dy) * 22, x = i * 22;
          const color = r[k] ? colors[limits.filter((t) => +r[k] >= t).length] : "#000";
          return `<rect x="${x}" y="${y}" width="22" height="22" fill="${color}"/>${r[k] ? "" : `<path stroke="#aaa" d="M${x + 3} ${y + 19}l16 -16"/>`}`;
        }));
        const center = field2.find((r) => r.dy === "0").center;
        const title2 = tr2("После вычитания фона", "Background subtracted") + " · " + row2.mid_utc.slice(0, 16).replace("T", " ") + " UTC";
        const label = tr2("Центральная ячейка", "Central cell") + " · " + (center ? num2(+center, 1) : "—");
        return `<figure class="cmp-field"><figcaption>${title2}</figcaption>
    <svg viewBox="-10 0 262 290" role="img" aria-label="${title2} · ${label}">
    ${pixels.join("")}
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#000" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#fff" stroke-width="2"/>
    ${colors.map((c, i) => `<rect x="${1 + i * 30}" y="253" width="30" height="10" fill="${c}"/>`).join("")}
    ${limits.map((t, i) => `<text text-anchor="middle" x="${31 + i * 30}" y="281">${t}</text>`).join("")}</svg>
    <p>${label} · λ ${num2(+lon, 2)}° · β ${num2(+lat, 2)}°</p>
    <p>${tr2("Одна ячейка занимает 1° по долготе вправо и 1° по широте вверх. Круг показывает апертуру в середине наблюдения. Тёплые цвета означают избыток в единицах карты, синие — дефицит. Штрих отмечает пропуск.", "Each cell spans 1° in longitude to the right and 1° in latitude upwards. The circle marks the mid-exposure aperture. Warm colours indicate excess in map units, blue tones a deficit. A slash marks missing data.")}</p></figure>`;
      }
      const atlasLink = '<a href="#read/atlas">3I / ATLAS →</a>';
      const waterLink = '<a href="#read/comparison">G235H →</a>';
      const pointing = tr2("Положение телескопа", "Pointing");
      const numberCells = (r, keys) => keys.map((k) => num2(+r[k], 4));
      const dots = (title2, rows, labels2, series, step) => {
        const valid = (r, k) => k !== "delta_nm" || r.flag !== "1";
        const values = rows.flatMap((r) => series.filter(([k]) => valid(r, k)).map(([k]) => +r[k]));
        const lo = Math.floor(Math.min(0, ...values) / step) * step;
        const hi = Math.max(step, Math.ceil(Math.max(0, ...values) / step) * step);
        const levels = [lo, (lo + hi) / 2, hi];
        if (lo < 0 && hi > 0) {
          levels[1] = 0;
          if (folder === "radii" || folder === "tetra") {
            const gap = Math.ceil((hi - lo) / 5 / step) * step;
            levels[0] = Math.min(lo, -gap);
            levels[2] = Math.max(hi, gap);
          }
        }
        const key = series.map(([, name], i) => `<strong style="color:${colours[i]}">${i ? "■" : "●"} ${name}</strong>`);
        const caption = labels2.length === 0 ? pointing : labels2.map((name, i) => String(i + 1) + " · " + name).join("   /   ");
        const curves = series.map(([field2, label], i) => ({
          label,
          scatter: true,
          dx: folder === "bands" || folder === "radii" || folder === "tetra" ? i ? 4 : -4 : 0,
          points: rows.map((r, i2) => [i2 + 1, +r[field2], "", (labels2[i2] ?? pointing + " " + (i2 + 1)) + " · " + label + " " + num2(+r[field2], 4)]).filter((_, i2) => valid(rows[i2], field2))
        }));
        return '<div class="phys-key">' + key.join("") + "</div>" + plot(title2, caption, rows.map((_, i) => i + 1), levels, curves);
      };
      if (folder === "fors") return forsStudy(study, options, { tr: tr2, num: num2, table, dots, plot, legend, report: report2 });
      if (folder === "bands" || folder === "radii" || folder === "tetra") return dustStudy(study, options, { tr: tr2, num: num2, table, dots, plot, legend, report: report2 });
      const swanLinks = '<a href="https://swan.projet.latmos.ipsl.fr/data/">SWAN ↗</a>';
      const uvLink = '<a href="#compare/validation/swanfit">' + tr2("Проверить модель", "Test the fit") + " →</a>";
      if (study === "uvfield") {
        const star = val("field"), band = val("band");
        const rows = data.s18_rings.filter((r) => r.star === star && r.band === band);
        const points = data.s18_examples.filter((r) => r.star === star && r.date.startsWith(val("epoch")) && r.side === val("sensor"));
        const sources = data.s18_td1.filter((r) => r.star === star && r.target === "0" && +r.r <= 4 && +r["f" + band] > 0);
        const bright = sources.sort((a2, b2) => +b2["f" + band] - +a2["f" + band]).slice(0, 3);
        const total = rows.slice(0, 2).reduce((sum, r) => sum + +r.ratio, 0);
        const a = tr2("Лучи SWAN", "SWAN rays"), b = tr2("Соседи TD-1", "TD-1 neighbours");
        const x = (p) => (158 + +p.east * 35).toFixed(2), y = (p) => (158 - +p.north * 35).toFixed(2);
        const name = star === "10Lac" ? "10 Lac" : "η UMa";
        const group = points[0].date + " · " + name + " · " + (val("sensor") === "1" ? "SU+Z" : "SU−Z");
        const fields2 = tr2("Восток вправо, север вверх. Круг радиусом 2° и кольцо фона 2,5–4°.", "East right, north up. Aperture of 2° with a 2.5–4° sky annulus.");
        return report2(
          tr2("Какие звёзды попали в поле SWAN?", "Which stars fall in the SWAN field?"),
          `
    <p>${tr2("Первая общая карта для обеих звёзд в выбранной группе. В центре находится цель. Точки показывают направления лучей. Квадраты отмечают трёх самых ярких соседей с положительным потоком до 4°.", "First shared map for both stars in the selected group. The target is at the centre. Dots mark ray directions. Squares mark the three brightest positive neighbours within 4°.")}</p>
    <div class="phys-metrics">${metric(a, String(points.length))}${metric(tr2("Соседи / цель до 2°", "Neighbours / target within 2°"), num2(total, 7))}</div>
    <div class="phys-key"><strong style="color:var(--mint)">● ${a}</strong><strong style="color:var(--gold)">■ ${b}</strong></div>
    <figure><figcaption>${group}</figcaption><svg style="max-width:420px;height:auto" role="img" aria-label="${group} · ${fields2}" viewBox="0 0 316 316">
    <path d="M18 158H298 M158 18V298" fill="none" stroke="var(--rule)"/>
    ${[2, 2.5, 4].map((r) => `<circle cx="158" cy="158" r="${r * 35}" fill="none" stroke="var(--ink)" stroke-opacity=".64" stroke-dasharray="${r === 2 ? "none" : "4 4"}"/>`).join("")}
    ${points.map((p) => `<circle cx="${x(p)}" cy="${y(p)}" r="1.9" fill="var(--mint)" fill-opacity=".75"><title>${p.packet} · ${p.pixel} · ${num2(+p.cps, 1)} s⁻¹</title></circle>`).join("")}
    ${bright.map((p, i) => `<g transform="translate(${x(p)} ${y(p)})"><rect x="-4" y="-4" width="8" height="8" fill="var(--gold)" stroke="var(--bg)"/><title>${i + 1} · HD ${p.hd} · ${num2(+p.r)}°</title></g>`).join("")}
    <path d="M151 158H165 M158 151V165" stroke="var(--ink)" stroke-width="2.5"/>
    </svg><div class="cmp-axis">${fields2}</div></figure>
    ${table(b, ["№", "HD", tr2("Расстояние", "Distance"), tr2("Восток", "East"), tr2("Север", "North")], bright.map((r, i) => [String(i + 1), r.hd || "—", ...["r", "east", "north"].map((k) => num2(+r[k]) + "°")]))}
    ${table(tr2("Кольца каталога", "Catalogue rings"), ["№", "r · °", tr2("Измерены", "Measured"), tr2("Сумма / цель", "Sum / target")], rows.map((r, i) => [String(i + 1), num2(+r.low) + "–" + num2(+r.high), r.valid + " / " + r.n, num2(+r.ratio, 7)]))}
    <p>${tr2("При смене года изменяется покрытие лучами. Каталог остаётся тем же. В суммах сохранены отрицательные измерения. У η UMa на 156,5 нм сумма до 2° согласуется с нулём.", "Changing the year changes ray coverage. The catalogue stays fixed. Sums retain negative fluxes. For η UMa at 156.5 nm the sum within 2° is consistent with zero.")}</p>`,
          rows.map((r) => ({ ...r, date: points[0].date, side: val("sensor"), rays: String(points.length) })),
          ["rings", "td1", "examples", "coverage", "beams"],
          uvLink + swanLinks
        );
      }
      if (study === "swanfit") {
        const sample = data.s18_comparison.filter((r) => r.star === val("field") && r.width === val("sigma") && r.correction === val("pixels"));
        const rows = sample.filter((r) => r.model === val("band")).sort((a, b) => +a.year - +b.year || +b.side - +a.side).map((r) => ({
          ...r,
          single: sample.find((s) => s.side === r.side && s.year === r.year && s.model === "single").ratio
        }));
        const names2 = rows.map((r) => r.year + (r.side === "1" ? " +Z" : " −Z"));
        const one = tr2("Одна звезда", "Single star"), many = tr2("С соседями", "With neighbours");
        return report2(
          tr2("Улучшают ли соседи прогноз?", "Do neighbours improve the prediction?"),
          `
    <p>${tr2("Сравниваем оценку потока с прогнозом по Сириусу и Веге. На графике единица означает совпадение. В последнем столбце таблицы указано число карт, на которых модель с соседями точнее предсказала лучи вне подгонки.", "Compare the flux estimate with a prediction from Sirius and Vega. A value of one means agreement. The last column counts maps where the neighbour model predicts held-out rays more accurately.")}</p>
    ${dots(tr2("Измерение / прогноз", "Measured / predicted"), rows, names2, [["single", one], ["ratio", many]], 0.5)}
    ${table("SWAN · TD-1", ["№", tr2("Год и датчик", "Year and sensor"), one, many, tr2("Отношение ошибок", "Error ratio"), tr2("Улучшено", "Improved")], rows.map((r, i) => [String(i + 1), names2[i], ...numberCells(r, ["single", "ratio", "test_ratio"]), r.wins + " / " + r.n]))}
    <p>${tr2("Пакеты поочерёдно служат для подгонки и проверки. Отношение ошибок меньше единицы означает меньшую ошибку с соседями. Более точная общая яркость может сочетаться с худшим прогнозом отдельных лучей.", "Alternating packets swap training and test roles. An error ratio below one favours the neighbour model. Closer agreement in total brightness can coincide with worse predictions of individual rays.")}</p>`,
          rows,
          ["comparison", "profiles", "pixels", "td1"],
          swanLinks + '<a href="#compare/validation/uvfield">TD-1 →</a>'
        );
      }
      if (study === "swanhistory") {
        const rows = data.s18_history.filter((r) => r.method + "/" + r.width === val("trial")).sort((a, b) => +a.year - +b.year || +b.side - +a.side);
        const series = ["1", "-1"].map((side, i) => ({
          label: i ? "SU−Z" : "SU+Z",
          scatter: true,
          dx: i ? 4 : -4,
          points: rows.filter((r) => r.side === side).map((r) => [+r.year, 100 * +r.relative, "", r.year + " · " + num2(100 * +r.relative, 1) + "%"])
        }));
        return report2(
          tr2("Как менялся отклик SWAN?", "How did the SWAN response change?"),
          `
    <p>${tr2("Сириус и Вега задают масштаб для каждого датчика отдельно. На графике показана чувствительность относительно 2015 года. Коэффициент G переводит частоту отсчётов в яркость в рэлеях. Если G растёт, число отсчётов на единицу яркости падает.", "Sirius and Vega set the scale separately for each sensor. The chart shows sensitivity relative to 2015. The coefficient G converts count rate to rayleighs. Larger G means fewer counts per unit brightness.")}</p>
    <div class="phys-key"><strong style="color:var(--mint)">● SU+Z</strong><strong style="color:var(--gold)">■ SU−Z</strong></div>
    ${plot(tr2("Отклик к 2015 году, %", "Response relative to 2015, %"), tr2("Год", "Year"), [2015, 2020, 2025], [0, 50, 100], series)}
    ${table("G · R / (s⁻¹)", ["№", tr2("Год", "Year"), "SU", "G", tr2("Отклик, %", "Response, %"), "P16–P84 · %", tr2("Отсчёт HV", "HV readout")], rows.map((r, i) => [String(i + 1), r.year, r.side === "1" ? "+Z" : "−Z", num2(+r.gain, 4), num2(+r.relative * 100, 2), num2(+r.lo * 100, 1) + "–" + num2(+r.hi * 100, 1), num2(+r.hv, 2)]))}
    <p>${tr2("Интервал показывает разброс при повторной выборке дат наблюдений. Напряжение не определяет полную чувствительность. Звёзды ограничивают широкополосный отклик, перенос на Lyα требует отдельного допущения.", "The interval reflects resampling observing dates. Voltage does not determine total sensitivity. The stellar response is broadband. Transferring it to Lyα requires a separate assumption.")}</p>`,
          rows,
          ["history", "units", "pixels", "comparison"],
          swanLinks + '<a href="#compare/validation/lyalpha">Lyα →</a>'
        );
      }
      if (study === "lyalpha") {
        const test = val("scale"), src = val("sun");
        const rows = data.s18_scenarios.filter((r) => r.method + "/" + r.width === test && r.source === src);
        const errors = data.s18_errors.filter((r) => r.method + "/" + r.width === test && r.source === src);
        const names2 = [tr2("Расчёт", "Estimate"), tr2("Tan и соавт.", "Tan et al.")];
        const curves = ["Q28", "published"].map((k, i) => ({
          label: names2[i],
          scatter: true,
          dx: i ? 2 : -2,
          points: rows.map((r) => [+r.date.slice(8) + (r.date.slice(5, 7) === "12" ? 30 : 0), +r[k], "", r.date + " · " + num2(+r[k])])
        }));
        const top = Math.ceil(Math.max(...rows.flatMap((r) => [+r.Q28, +r.published])));
        const note = test === "map/0" ? tr2("Исходная яркость карты без дополнительного множителя.", "Map brightness without further scaling.") : test === "paper/0" ? tr2("Для всех дат применяется один и тот же множитель 3,2 / 4,1.", "Apply the same factor of 3.2 / 4.1 on all dates.") : tr2("Сценарий предполагает, что отклик в Lyα менялся так же, как у звёзд. Опора 2020 года равна 3,8 Рл на отсчёт/с. Доля SU+Z оценена по пересечению апертуры с лучами.", "This scenario assumes the Lyα response tracked the stars. The 2020 anchor is 3.8 R per count/s. The SU+Z share uses ray overlap with the aperture.");
        return report2(
          tr2("Как шкала Lyα влияет на расход воды?", "How does the Lyα scale affect water production?"),
          `
    <p>${note} ${tr2("Показана медиана абсолютных отклонений от опубликованных значений в процентах.", "The figures give median absolute percentage differences from the published values.")}</p>
    <div class="phys-metrics">${errors.map((e) => metric(e.month === "all" ? tr2("Весь период", "All dates") : e.month === "11" ? tr2("Ноябрь", "November") : tr2("Декабрь", "December"), num2(+e.medape, 2) + "%")).join("")}</div>
    <div class="phys-key"><strong style="color:var(--mint)">● ${names2[0]}</strong><strong style="color:var(--gold)">■ ${names2[1]}</strong></div>
    ${plot("Q(H₂O) · 10²⁸ s⁻¹", tr2("Номер дня с 1 ноября 2025, 31 = 1 декабря", "Day from 1 November 2025, 31 = 1 December"), [13, 20, 27, 34, 41, 47], [0, top / 2, top], curves)}
    ${table("3I/ATLAS · 10²⁸ s⁻¹", ["№", "2025", "SU+Z · %", tr2("Множитель", "Factor"), ...names2], rows.map((r, i) => [String(i + 1), r.date.slice(5), num2(+r.share * 100, 1), ...numberCells(r, ["factor", "Q28", "published"])]))}
    <p>${tr2("В выборке ESA за 2020 год 748 записей PHEBUS описывают температуру, ток и положение сканера. Исходных спектров для независимого измерения коэффициента в этой выборке нет.", "The ESA sample for 2020 contains 748 PHEBUS records of temperature, current and scanner position. It supplies no spectra for an independent measurement of the coefficient.")}</p>`,
          rows,
          ["scenarios", "errors", "history", "phebus", "collections", "deposits", "archive"],
          '<a href="https://doi.org/10.3847/PSJ/ad7502">Pryor et al. ↗</a><a href="https://arxiv.org/abs/2601.15443v2">Tan et al. ↗</a><a href="#compare/validation/swanhistory">SWAN →</a>'
        );
      }
      const methaneLinks = '<a href="https://doi.org/10.5281/zenodo.23246274">Zenodo ↗</a><a href="https://doi.org/10.1038/s41550-026-03002-5">C86 ↗</a>';
      const dhLink = '<a href="#compare/validation/methane17">D/H →</a>';
      const rowIndex = tr2("Номер строки", "Row index");
      if (study === "ethane") {
        const first = +val("block");
        const rows = data.ch_replay.filter((r) => r.gas === "CH3D" && +r.i >= first && +r.i < first + 10);
        const code = tr2("Формула блокнота", "Notebook formula"), archive2 = tr2("Вход PSG", "PSG input");
        const key = tr2("Канал", "Channel");
        const curves = ["notebook", "flux"].map((k, i) => ({
          label: i ? archive2 : code,
          scatter: true,
          dx: i ? 3 : -3,
          points: rows.map((r, j) => [j + 1, +r[k], "", key + " " + r.i + " · " + num2(+r[k])])
        }));
        const flux = rows.flatMap((r) => [+r.notebook, +r.flux]);
        const low = Math.floor(Math.min(...flux) / 5) * 5, high = Math.ceil(Math.max(...flux) / 5) * 5;
        const peak = rows.reduce((a, b) => +a.ethane > +b.ethane ? a : b);
        return report2(
          tr2("Сколько этана вычли из спектра?", "How much ethane was subtracted?"),
          `
    <p>${tr2("В формуле остатка блокнота CH₃D пропущен этан. Вычитание архивного шаблона C₂H₆ воспроизводит поток на входе PSG во всех 110 каналах. Максимальная разность в выбранной десятке", "The CH₃D notebook residual omits ethane. Subtracting the archived C₂H₆ template reproduces all 110 PSG input fluxes. The largest difference in this group is")} <strong>${num2(+peak.ethane, 4)} μJy</strong> (${key} ${peak.i}).</p>
    <div class="phys-key"><strong style="color:var(--mint)">● ${code}</strong><strong style="color:var(--gold)">■ ${archive2}</strong></div>
    ${plot("CH₃D · μJy", rowIndex, rows.map((_, i) => i + 1), [low, (low + high) / 2, high], curves)}
    ${table("CH₃D · μJy", ["№", key, "λ · μm", code, archive2, "C₂H₆", "σ · PSG", tr2("Маска", "Mask")], rows.map((r, i) => [String(i + 1), r.i, num2(+r.um, 7), ...numberCells(r, ["notebook", "flux", "ethane", "sigma"]), r.region === "open" ? "—" : r.region]))}
    <p>${tr2("Для ошибок восстановлен коэффициент 0,128079 при шаблоне этана. Его подобрали на 38 открытых каналах и проверили на 38 других. Большие σ уменьшают вес каналов с маской. Участок 3,320–3,328 мкм сохранил обычные веса.", "An inferred factor of 0.128079 on the ethane template predicts the errors on 38 open channels after fitting 38 others. Large σ downweights masked channels. The 3.320–3.328 μm interval retains regular weights.")}</p>`,
          rows,
          ["replay", "inputs", "audit", "files"],
          methaneLinks + dhLink
        );
      }
      if (study === "dispersion") {
        const fits = data.ch_centroids.filter((r) => r.mode === val("profile"));
        const slopes = data.ch_slopes.filter((r) => r.mode === val("profile"));
        const rows = fits.filter((r) => r.pid === "1125").map((r) => {
          const other = fits.find((t) => t.pid === "1492" && t.line === r.line);
          return { ...r, v2: other.v_kms, center2: other.center_um };
        });
        const unit = tr2("Смещение, км/с", "Offset, km/s");
        const curves = ["v_kms", "v2"].map((k, i) => ({
          label: i ? "1492" : "1125",
          scatter: true,
          points: rows.map((r) => [+r.rest_um, +r[k], "", r.line + " · " + num2(+r[k])])
        }));
        const speeds = rows.flatMap((r) => [+r.v_kms, +r.v2]);
        const lo = Math.floor(Math.min(...speeds) / 5) * 5, hi = Math.ceil(Math.max(...speeds) / 5) * 5;
        return report2(
          tr2("Насколько точно две линии предсказывают третью?", "How well do two lines predict a third?"),
          `
    <p>${tr2("В двух спектрах туманности SMP LMC 58 проводим прямую через переходы водорода 10 → 5 и 8 → 5. Для линии 9 → 5 у 3,30 мкм вычитаем прогноз из измерения.", "In two spectra of the nebula SMP LMC 58, draw a line through hydrogen transitions 10 → 5 and 8 → 5. Subtract its prediction from the measured offset for 9 → 5 near 3.30 μm.")}</p>
    ${table("H I · 9 → 5", ["ID", tr2("Наклон, км/с на мкм", "Slope, km/s per μm"), tr2("Прогноз", "Prediction"), tr2("Измерение", "Measured"), "Δ · km/s"], slopes.map((r) => [r.pid, ...numberCells(r, ["local_kms_um", "predicted_kms", "measured_kms", "delta_kms"])]))}
    <div class="phys-key"><strong style="color:var(--mint)">● 1125 · 2022</strong><strong style="color:var(--gold)">■ 1492 · 2023</strong></div>
    ${plot(unit, "H I · λ₀ · μm", [2.8, 3.4, 4, 4.6, 5.2], [lo, (lo + hi) / 2, hi], curves)}
    ${table(unit, ["№", "H I", "λ₀ · μm", "1125", "1492"], rows.map((r, i) => [String(i + 1), r.line.replace("-", " → "), num2(+r.rest_um, 6), ...numberCells(r, ["v_kms", "v2"])]))}
    <p>${tr2("Скорость газа и форма линий влияют на смещения. Для метана проверяем только наклоны при линейном фоне. Перенос абсолютной скорости туманности на комету был бы ошибкой.", "Gas velocity and line shape affect the offsets. We test only the linear-baseline slopes on methane. The absolute velocity of the nebula does not apply to the comet.")}</p>`,
          rows,
          ["slopes", "centroids", "samples", "references"],
          dhLink + '<a href="https://jwst-docs.stsci.edu/jwst-calibration-status/nirspec-calibration-status/nirspec-ifu-calibration-status">STScI ↗</a>'
        );
      }
      if (study === "methane17") {
        const rows = data.ch_sensitivity.filter((r) => r.mode === val("input") && r.mask === val("mask") && r.degree === val("degree"));
        const labels2 = [tr2("Весь диапазон", "Full span"), tr2("База", "Baseline"), "1125", "1492", "−0.1", "+0.1"];
        const curve = { label: "D/H", scatter: true, points: rows.map((r, i) => [i + 1, +r.dh_pct, "", labels2[i] + " · " + num2(+r.dh_pct, 6)]) };
        const values = rows.map((r) => +r.dh_pct);
        const lo = Math.floor(Math.min(...values) * 100) / 100, hi = Math.ceil(Math.max(...values) * 100) / 100;
        return report2(
          tr2("Меняется ли доля дейтерия в метане?", "How sensitive is the deuterium fraction in methane?"),
          `
    <p>${tr2("Сравните результат для всего диапазона с расчётом без крайних отсчётов. Меняйте вход CH₃D, маску и фон по одному. Дополнительная маска убирает участок 3,320–3,328 мкм.", "Compare the full range with a fit that drops the endpoints. Change the CH₃D input, mask and baseline one at a time. The extra mask removes 3.320–3.328 μm.")}</p>
    <div class="phys-metrics">${metric(tr2("Весь диапазон", "Full range"), num2(values[0], 5) + "%")}${metric(tr2("Без крайних точек", "Without endpoints"), num2(values[1], 5) + "%")}</div>
    ${plot("D/H · %", rowIndex, [1, 2, 3, 4, 5, 6], [lo, (lo + hi) / 2, hi], [curve])}
    ${table("CH₄ + CH₃D", ["№", tr2("Шкала", "Scale"), "CH₄", "CH₃D", "D/H · %", tr2("Δ, п. п.", "Δ, pp"), "χ²ν CH₄", "χ²ν CH₃D"], rows.map((r, i) => [String(i + 1), labels2[i], r.n4, r.n3d, num2(+r.dh_pct, 6), i ? num2(+r.delta_pp, 6) : "—", ...numberCells(r, ["chi4_red", "chi3d_red"])]))}
    <p>${tr2("Δ отсчитываем от строки 2. В строках 3 и 4 наклон шкалы взят по туманности, в 5 и 6 оба шаблона смещены на десятую долю канала. Состав каналов в строках 2–6 одинаков.", "Δ is relative to row 2. Rows 3 and 4 apply slopes from the nebula. Rows 5 and 6 shift both templates by a tenth of a channel. Rows 2–6 use identical channels.")}</p>
    <p>${tr2("Формы линий фиксированы, приведённое χ² велико. Это проверка чувствительности. По ней нельзя объяснить разницу между 3,33% в препринте и 3,18% в приложении.", "Line shapes are fixed and reduced χ² is large. This sensitivity test cannot identify the cause of the difference between 3.33% in the preprint and 3.18% in the supplement.")}</p>`,
          rows,
          ["sensitivity", "slopes", "replay"],
          methaneLinks + '<a href="#compare/validation/ethane">C₂H₆ →</a><a href="#compare/validation/dispersion">SMP LMC 58 →</a>'
        );
      }
      if (study === "crossvisit" || study === "masking") {
        const test = study === "crossvisit";
        const sky = test && val("target") === "6";
        const rows = test ? data.c03_pairs.filter((r) => r.visit === val("target") && r.part === val("part") && r.model === val("model")) : data.c03_water.filter((r) => r.model === val("model"));
        const full = rows.filter((r) => r.mask === "all"), cut = rows.filter((r) => r.mask === "trim");
        const field2 = test ? val("measure") : val("quantity");
        const unit = test ? tr2("Разброс / прогноз", "Scatter / prediction") : { Q27: "Q · 10²⁷ s⁻¹", T_K: "T · K", opr: "OPR", chi2_red: "χ²ν" }[field2];
        const left = tr2("Все каналы", "All channels"), right = tr2("После отбора", "Retained");
        const axis = test ? tr2("Номер пары", "Pair index") : pointing;
        const values = rows.map((r) => +r[field2]);
        const step = test ? 0.1 : field2 === "Q27" ? 5e-3 : field2 === "opr" ? 0.05 : field2 === "T_K" ? 0.2 : 1;
        const lo = Math.max(0, Math.floor((Math.min(...values, ...test ? [1] : []) - step / 2) / step) * step);
        const hi = Math.ceil((Math.max(...values, ...test ? [1] : []) + step / 2) / step) * step;
        const curves = [full, cut].map((group, i) => ({ label: i ? right : left, dx: i ? 4 : -4, scatter: true, points: group.map((r, j) => [j + 1, +r[field2], "", num2(+r[field2], 5)]) }));
        if (test) curves.push({ label: tr2("Цель", "Target"), points: [[1, 1], [6, 1]] });
        const median = (set) => {
          const sorted = set.map((r) => +r[field2]).sort((a, b) => a - b), mid = sorted.length / 2;
          return num2((sorted[mid - 1] + sorted[mid]) / 2, 4);
        };
        const bands = sky ? { train: "2.480–2.515", test: "2.525–2.560", lines: "2.571–2.759" } : { train: "3.180–3.240", test: "3.250–3.290", lines: "3.300–3.360" };
        const title2 = test ? (sky ? "G235H · 005 → 006" : "G395H · 007 → 0" + val("target")) + " · " + bands[val("part")] + " μm" : "G235H · 005 · H₂O";
        const info = test ? tr2("Сравните разброс разности двух экспозиций с прогнозом. Выше единицы остатки больше ожидаемых. Шесть пар используют четыре общих положения.", "Compare the scatter of each exposure difference with its prediction. Above one, residuals exceed expectations. Six pairs share four pointings.") + " " + (sky ? tr2("006 — смещённое поле фона. Центр задан заголовком FITS.", "006 is an offset sky field centred on the FITS reference pixel.") : tr2("Визиты на комету могут различаться по яркости и структуре комы.", "Brightness and coma structure can change between visits.")) : tr2("Повторяем подгонку воды на самом визите 005. Исключение сильных линий убирает и часть полезного сигнала. Это проверка чувствительности.", "Refit the water band in visit 005 itself. Removing strong lines removes some real signal. This is a sensitivity check.");
        return report2(
          title2,
          `
    <p>${info}</p>
    <div class="phys-metrics">${[full, cut].map((set, i) => metric(tr2("Медиана", "Median") + " · " + (i ? right : left) + " · " + unit, median(set))).join("")}</div>
    <p>${tr2("Каналов до и после отбора", "Channels before and after selection")} · <strong>${full[0].channels} → ${cut[0].channels}</strong>.
    ${tr2("Один раз отмечаем пики и провалы, повторившиеся хотя бы в трёх из четырёх опорных экспозиций. Убираем эти каналы и по одному соседу с каждой стороны. Выбор модели отдельно меняет обучение.", "Flag peaks and dips in at least three of four reference exposures once. Omit these channels and their immediate neighbours. Model choice controls training separately.")}</p>
    <div class="phys-key"><strong style="color:var(--mint)">● ${left}</strong><strong style="color:var(--gold)">■ ${right}</strong>${test ? '<strong style="color:var(--blue)">··· 1</strong>' : ""}</div>
    ${plot(unit, axis, full.map((_, i) => i + 1), [lo, (lo + hi) / 2, hi], curves)}
    ${table(unit, ["№", ...test ? [tr2("Пара", "Pair")] : [], left, right, "Δ"], full.map((r, j) => [String(j + 1), ...test ? [r.a + " − " + r.b] : [], num2(+r[field2], 5), num2(+cut[j][field2], 5), num2(+cut[j][field2] - +r[field2], 5)]))}
    ${test ? "<details open><summary>" + tr2("Какой канал сильнее всего меняет χ²?", "Which channel has the largest effect on χ²?") + "</summary><p>" + tr2("Для каждой пары отдельно удаляем один канал. Указаны его длина волны и процент уменьшения χ² после повторной подгонки. Этот поиск не меняет маску.", "Omit one channel at a time within each pair. The table gives its wavelength and the percentage decrease in χ² after refitting. This search leaves the original mask intact.") + "</p>" + table("λ · μm / Δχ² · %", [tr2("Пара", "Pair"), left, right], full.map((r, j) => [r.a + " − " + r.b, ...[r, cut[j]].map((s) => num2(+s.peak_um, 6) + " / " + num2(+s.fraction * 100, 2) + "%")])) + "</details>" : ""}
    <p>${tr2("Δ = после отбора минус до отбора.", "Δ = retained minus all.")} ${test ? tr2("Для поправки каждую пару делим на её разброс в обучающей полосе опорного визита с тем же правилом отбора.", "Scaling divides each pair by its scatter in the reference training band under the same selection rule.") : tr2("OPR — отношение орто- и пара-воды. Q — число молекул в секунду.", "OPR is the ortho-to-para ratio. Q counts molecules per second.")}</p>`,
          rows,
          test ? ["pairs", "summary", "masks", "training", "spectra", "bands", "centres", "ranges", "background"] : ["water", "masks", "spectra", "bands"],
          test ? '<a href="#read/comparison">NIRSpec →</a>' : waterLink
        );
      }
      if (study === "precision23") {
        const rows = data.c03_ratios;
        const factor = val("units") === "percent" ? 100 : 1;
        const names2 = [tr2("Табл. 1 · Q", "Table 1 · Q"), tr2("Табл. 1 · % CO", "Table 1 · % CO"), "§4.1 · % CO"];
        const unit = "CO₂/H₂O" + (factor === 100 ? " · %" : "");
        const curves = ["low", "high"].map((field2) => ({ label: field2, dx: field2 === "low" ? -4 : 4, scatter: true, points: rows.map((p, i) => [i + 1, +p[field2] * factor, "", names2[i]]) }));
        return report2(
          tr2("Объясняет ли округление разницу?", "Can rounding explain the difference?"),
          `
    <p>${tr2("В таблице 1 авторы приводят 103 ± 8%. В §4.1 доли CO₂ и воды относительно CO дают 95,5%. Для каждой пары меняем исходные числа на половину последнего разряда в противоположных направлениях.", "Table 1 reports 103 ± 8%. The CO₂ and water shares relative to CO in §4.1 yield 95.5%. Move each pair of inputs by half a last digit in opposite directions.")}</p>
    <div class="phys-key"><strong style="color:var(--mint)">● min</strong><strong style="color:var(--gold)">■ max</strong></div>
    ${plot(unit, tr2("Номер строки", "Row index"), [1, 2, 3], [0.95, 1, 1.05].map((v) => v * factor), curves)}
    ${table(unit, ["№", tr2("По данным", "Input"), tr2("Частное", "Quotient"), "min", "max"], rows.map((r, i) => [String(i + 1), names2[i] + " · " + num2(+r.carbon) + " / " + num2(+r.water), ...["ratio", "low", "high"].map((k) => num2(+r[k] * factor, 5))]))}
    <p>${tr2("Диапазоны округления таблицы и текста не пересекаются. При этом 95,5% попадает в интервал 103 ± 8%. Точность печати и погрешность измерения отвечают на разные вопросы. Авторского разъяснения пока нет.", "The table and text rounding ranges do not overlap. Yet 95.5% lies within 103 ± 8%. Printed precision and measurement uncertainty answer different questions. We have not found an author clarification.")}</p>`,
          rows,
          ["ratios"],
          '<a href="https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5">C03 ↗</a><a href="#claim/dec-ratio">CO₂/H₂O →</a>'
        );
      }
      if (study === "footprint") {
        const rows = data.mrs_overlap.filter((r) => r.anchor === val("anchor") && r.line === val("feature") && r.sky === val("blank"));
        const tiles = data.mrs_tiles.filter((r) => r.anchor === val("anchor"));
        const own = tr2("Своя область", "Individual field"), common = tr2("Общая область", "Shared field");
        const shared = rows.filter((r) => r.mask === "common");
        const pairs = shared.map((r) => ({ ...r, individual: rows.find((x) => x.mask === "own" && x.position === r.position).difference }));
        const pct = (x) => num2(100 * +x, 1) + "%";
        const maps2 = shared.map((r) => {
          const individual = rows.find((t) => t.mask === "own" && t.position === r.position);
          const title2 = tr2("Положение ", "Position ") + r.position + tr2(" · покрытие кольца ", " · annulus coverage ") + pct(individual.f_ring);
          const cells = tiles.map((t) => {
            const x = (23 - +t.col) * 10, y = (23 - +t.row) * 10;
            const a = 10 * +t.common / 256, b = 10 * +t["p" + r.position] / 256;
            return `<rect x="${x}" y="${y}" width="9.6" height="9.6" fill="#283949"/>
      <rect x="${x}" y="${y}" width="${b}" height="9.6" fill="#ffc47d"/>
      <rect x="${x}" y="${y}" width="${a}" height="9.6" fill="#57cfbd"/>`;
          }).join("");
          return `<figure><svg role="img" aria-label="${title2}" viewBox="-4 -4 248 248">${cells}</svg>
     <figcaption>№ ${r.position} · ${pct(individual.f_ring)}</figcaption></figure>`;
        }).join("");
        return report2(
          tr2("Сохраняется ли избыток на общем участке неба?", "Does the excess persist on the same sky area?"),
          `
    <p>${tr2("Четыре карты совмещены относительно кометы. Север сверху, восток слева. Бирюзовым отмечены общие площадки, жёлтым — дополнительные площадки данного кадра. Под картами указана доступная доля кольца.", "Four fields registered to the comet, north up and east left. Teal marks the intersection. Gold adds the area unique to each exposure relative to the intersection. Each caption reports annulus coverage.")}</p>
    <div class="mrs-maps">${maps2}</div>
    <p><strong>${common}</strong> · ${tr2("центр", "core")} ${pct(shared[0].f_core)} · ${tr2("кольцо", "annulus")} ${pct(shared[0].f_ring)}</p>
    <p>${tr2("Каждый кадр сравнивается с пересечением всех четырёх полей. Требуем данные во всех шести окнах. Единый фон меняет яркость обеих областей поровну, поэтому их разность не меняется. Отрицательный остаток возможен после вычитания континуума.", "Compare each exposure with the four-way intersection. All six wavelength windows must be valid. A uniform sky shifts both measurements equally and cancels in their difference. Continuum subtraction can leave a negative residual.")}</p>
    ${dots(tr2("Кольцо минус центр", "Annulus minus core") + " · MJy nm / sr", pairs, [], [["difference", common], ["individual", own]], 25)}
    ${[own, common].map((title2, i) => table(title2 + " · MJy nm / sr", ["№", tr2("Центр", "Core"), tr2("Кольцо", "Annulus"), "Δ", tr2("Доля кольца", "Ring coverage")], rows.filter((r) => r.mask === (i ? "common" : "own")).map((r) => [r.position, ...numberCells(r, ["core", "ring", "difference"]), pct(r.f_ring)]))).join("")}`,
          rows,
          ["overlap", "tiles", "stability", "matched", "pixels", "blanks", "centres"],
          atlasLink
        );
      }
      if (study === "response") {
        const rows = data.mrs_forecast.filter((r) => r.anchor === val("anchor") && r.region === val("region") && r.T === val("temp") && r.mode === val("lsf"));
        const refs2 = data.mrs_widths.filter((r) => r.radius_nm === "7" && r.weighted === "0" && r.line === "H13-7");
        return report2(
          tr2("Какую яркость дают другие линии воды?", "What do the other water lines predict?"),
          `
    <p>${tr2("Ширина H I 13–7 измерена по туманности SMP LMC 058. На общем участке четырёх полей подбираем амплитуду и сдвиг по 6,117 и 6,185 мкм. Окно 6,391 мкм оставляем для контроля. Собственная ширина линии туманности входит в оценку.", "Widths come from H I 13–7 in SMP LMC 058. Fit the amplitude and shift at 6.117 and 6.185 μm on the common footprint. Reserve 6.391 μm for testing. The reference includes intrinsic nebular broadening.")}</p>
    ${dots("6.391 μm · MJy nm / sr", rows, [], [["measured", tr2("Измерено", "Observed")], ["predicted", tr2("Прогноз", "Prediction")]], 10)}
    ${table("6.391 μm · MJy nm / sr", ["№", "FWHM · nm", tr2("Измерено", "Observed"), tr2("Прогноз", "Prediction"), tr2("Остаток", "Residual")], rows.map((r) => [r.position, ...numberCells(r, ["width_nm", "measured", "predicted", "residual"])]))}
    ${table("SMP LMC 058 · H I 13–7", ["№", "FWHM · nm", "FWHM · km/s", "δλ · nm"], refs2.map((r) => [r.visit, ...numberCells(r, ["width_nm", "kms", "delta_nm"])]))}`,
          rows,
          ["forecast", "matched", "widths", "features", "nebula"],
          atlasLink
        );
      }
      if (study === "excitation") {
        const rows = data.mrs_excitation.filter((r) => r.rate === val("rate") && r.nodes === val("nodes"));
        const names2 = { peak: tr2("По свету", "Peak"), track: "FITS", full: tr2("Поле", "Full") };
        const series = ["full", "peak", "track"].map((key) => ({ label: names2[key], points: rows.filter((r) => r.frame === key).map((r) => [+r.km, +r.ratio]) }));
        return report2(
          tr2("Как влияют столкновения молекул воды?", "How much does collisional quenching matter?"),
          `
    <p>${tr2("Сравните полную апертуру и две общие маски с привязкой по континууму и координатам FITS. Расчёт для одного верхнего уровня учитывает солнечную накачку, движение газа и поглощение. Коэффициент тушения задан как сценарий. Влияние его выбора меньше максимальной разницы между двумя сетками.", "Compare the full aperture and the shared masks registered by continuum and FITS coordinates. This one-upper-level test includes solar pumping, expansion and absorption. The assumed quenching rates have less effect than the largest change between numerical grids.")}</p>
    ${legend(series.map((r) => r.label))}
    ${plot(tr2("Кольцо / центр", "Annulus / core"), tr2("Масштаб источника, км", "Source scale, km"), [0, 500, 1e3, 1500, 2e3], [0.2, 0.4, 0.6], series)}
    ${table("6.391 μm · " + tr2("модель", "model"), [tr2("Маска", "Mask"), "km", tr2("Тонкий газ", "Thin limit"), tr2("Перенос", "Transfer")], rows.map((r) => [names2[r.frame], r.km, num2(+r.thin, 6), num2(+r.ratio, 6)]))}`,
          rows,
          ["excitation", "branches"],
          atlasLink
        );
      }
      if (study === "noise") {
        const rows = data.val_differences.filter((r) => r.part === val("sample"));
        const types = [["diagonal", tr2("Без связей", "Independent")], ["separable", tr2("По осям", "Separable")], ["joint", tr2("Совместно", "Joint")]];
        const series = types.map(([key, label]) => ({ label, points: rows.filter((r) => r.method === key).map((r, i) => [i + 1, +r.scatter]) }));
        const pairs = rows.filter((r) => r.method === "joint");
        return report2(tr2("Предсказывают ли ошибки разброс в соседней полосе?", "Does the noise prediction transfer to another band?"), `
    <p>${tr2("Цель — единица. На графике показан разброс разности двух экспозиций в единицах прогноза до поправки. В таблице второе число в ячейке учитывает масштаб, измеренный на 2,480–2,515 мкм. Поэтому на этом участке оно всегда равно единице. Шесть пар используют четыре общих положения.", "The target is one. The chart shows the scatter of each exposure difference in predicted units before scaling. The second number in each cell applies the scale from 2.480–2.515 μm and is one there by construction. Six pairs share four positions.")}</p>
    ${legend(series.map((s) => s.label))}${plot(tr2("Разброс / прогноз", "Scatter / prediction"), tr2("Номер пары", "Pair index"), [1, 2, 3, 4, 5, 6], [0, 1, 2, 3], series)}
    ${table(tr2("До и после поправки", "Before and after scaling"), ["№", tr2("Пара", "Pair"), ...series.map((s) => s.label)], pairs.map((p, i) => [String(i + 1), p.a + " − " + p.b, ...types.map(([key]) => {
          const r = rows.find((s) => s.a === p.a && s.b === p.b && s.method === key);
          return num2(+r.scatter) + " / " + num2(+r.calibrated);
        })]))}`, rows, ["differences", "prediction", "training", "channels", "covariance"], waterLink);
      }
      if (study === "gls") {
        const rows = data.val_gls.filter((r) => r.method === val("weight"));
        return report2(
          tr2("Как меняется оценка выделения воды?", "How does the water production estimate change?"),
          `
    <p>${tr2("Каждое положение даёт 474 канала. Меняйте матрицу ошибок и сравнивайте температуру, отношение орто- и пара-воды (OPR) и скорость выделения молекул Q. Даже при совместной модели приведённое χ² выше единицы.", "Each pointing supplies 474 channels. Change the error matrix and compare temperature, the ortho-to-para ratio (OPR) and production rate Q. Even with joint correlations reduced χ² exceeds one.")}</p>
    ${dots(tr2("Приведённое χ² по положениям", "Reduced χ² by pointing"), rows, [], [["chi2_red", "χ²ν"]], 2)}
    ${table("G235H · GLS", ["№", "T · K", "OPR", "Q · 10²⁷ s⁻¹", "χ²ν", "δλ · nm"], rows.map((r) => [r.position, ...numberCells(r, ["T_K", "opr", "Q27", "chi2_red", "shift_nm"])]))}`,
          rows,
          ["gls", "covariance", "channels"],
          waterLink
        );
      }
      if (study === "lines") {
        const rows = data.val_offsets.filter((r) => r.T === val("excitation") && r.width_nm === val("fwhm") && r.degree === val("poly"));
        return report2(
          tr2("Какую примесь удаётся привязать по длине волны?", "Which contaminant constrains the wavelength scale?"),
          `
    <p>${tr2("Сравните общий и отдельные сдвиги трёх примесей за пределами метановой полосы. Ошибка σ формальная. Прочерк означает нулевую амплитуду или сдвиг на границе. Значения χ²ν и слабый сигнал OH ограничивают интерпретацию. Перенос на 3,3 мкм остаётся условным.", "Compare shared and individual offsets outside the methane band. Errors are formal. Dashes indicate zero amplitude or a boundary solution. Large reduced χ² and weak OH limit the interpretation. Transfer to 3.3 μm remains conditional.")}</p>
    ${dots(tr2("Сдвиг по длине волны, нм", "Wavelength offset, nm"), rows, rows.map((r) => species(r.gas)), [["common_nm", tr2("Общий", "Shared")], ["delta_nm", tr2("Отдельный", "Individual")]], 0.1)}
    ${table("G395H · 3.47–3.62 μm", [tr2("Примесь", "Gas"), tr2("Общий · нм", "Shared · nm"), "δλ · nm", "σ · nm", "χ²ν", "Δχ² (0.399 nm)"], rows.map((r) => [species(r.gas), num2(+r.common_nm, 4), ...r.flag === "1" ? ["—", "—"] : numberCells(r, ["delta_nm", "formal_nm"]), num2(+r.chi2_red), r.flag === "1" ? "—" : num2(+r.penalty)]))}`,
          rows,
          ["offsets", "control", "isotope", "blends", "responses"],
          atlasLink
        );
      }
      if (study === "standards") {
        const rows = data.val_stars.filter((r) => r.year === val("year") && r.side === val("unit") && r.tilt === val("tilt") && r.training === "0");
        return report2(
          tr2("Насколько точен прогноз для других звёзд?", "How well do two stars predict the others?"),
          `
    <p>${tr2("Сириус и Вега задают масштаб. Для остальных звёзд сравниваем медианный сигнал с прогнозом. Единица означает совпадение. Для Lyα требуется отдельная калибровка.", "Sirius and Vega set the scale. Compare each other star’s median signal with the prediction. One means agreement. Lyα requires its own calibration.")}</p>
    ${dots(tr2("Сигнал / прогноз SWAN", "SWAN signal / prediction"), rows.map((r) => ({ ...r, reference: "1" })), rows.map((r) => esc(r.star)), [["ratio", tr2("Отношение", "Ratio")], ["reference", tr2("Совпадение", "Agreement")]], 0.5)}
    ${table("SWAN · CALSPEC · " + tr2("отсчёты · ср/с", "counts · sr/s"), [tr2("Звезда", "Star"), "N", tr2("Медиана", "Median"), tr2("Прогноз", "Prediction"), tr2("Отношение", "Ratio")], rows.map((r) => [esc(r.star), r.n, ...numberCells(r, ["median", "prediction", "ratio"])]))}`,
          rows,
          ["stars", "colours", "starlight", "star_files"],
          atlasLink
        );
      }
      if (study === "exposures") {
        const rows = data.val_exposures.filter((r) => r.line === val("feature") && r.sky === val("blank") && r.centre === val("centre"));
        return report2(
          tr2("Повторяется ли избыток в кольце?", "Does the annular excess repeat?"),
          `
    <p>${tr2("Покрытие показывает, какая часть кольца вошла в расчёт. Меняйте фон и сдвиг центра на один пиксель. Сохраняем отрицательные остатки после вычитания континуума. При неположительном сигнале отношение не имеет физического смысла.", "Coverage is the fraction of the full annulus sampled. Change the sky field or shift the centre by one pixel. We retain negative continuum residuals. Ratios with non-positive signals have no physical interpretation.")}</p>
    ${dots(tr2("Яркость в окне", "Window integral") + " · MJy nm / sr", rows, [], [["core", tr2("Центр", "Centre")], ["ring", tr2("Кольцо", "Annulus")]], 10)}
    ${table("MIRI · MJy nm / sr", ["№", tr2("Центр", "Centre"), tr2("Кольцо", "Annulus"), tr2("Кольцо / центр", "Annulus / centre"), tr2("Покрытие", "Coverage")], rows.map((r) => [r.position, ...numberCells(r, ["core", "ring", "ratio"]), num2(100 * +r.f_ring, 1) + "%"]))}`,
          rows,
          ["exposures", "miri_pixels", "effective", "pumping", "miri_files"],
          atlasLink
        );
      }
      if (study === "filters") {
        const rows = data.val_polarisation.filter((r) => r.order + "/" + r.radii === val("grid") && r.rotations === val("angles") && r.fraction === val("dustpart"));
        const mono = rows.filter((r) => r.filter === "mono");
        return report2(tr2("Что меняется при учёте полос VLT?", "What changes across the VLT passbands?"), `
    <p>${tr2("Сначала усредняем интенсивности с учётом солнечного спектра и пропускания. Сравните поляризацию в центре полосы и по трём узлам фильтра. Угол фазы 18,06°. Ориентиры наблюдений — V = −1,05 ± 0,15% и R = −0,82 ± 0,13%.", "We average intensities using sunlight and throughput weights. Compare monochromatic and three-node passband polarisation at phase 18.06°. Observed V = −1.05 ± 0.15% and R = −0.82 ± 0.13%.")}</p>
    ${dots(tr2("Поляризация в полосах, %", "Passband polarisation, %"), rows.filter((r) => r.filter === "band"), mono.map((r) => (r.shape === "chain" ? tr2("Цепь", "Chain") : tr2("Тетраэдр", "Tetra")) + " " + num2(+r.slope)), [["V", "V"], ["R", "R"]], 1)}
    ${table("2I · FORS2 · P (%)", [tr2("Форма · s", "Shape · s"), "V₀", "V", "R₀", "R"], mono.map((r) => {
          const b = rows.find((x) => x.filter === "band" && x.slope === r.slope && x.shape === r.shape);
          return [(r.shape === "chain" ? tr2("Цепь", "Chain") : tr2("Тетраэдр", "Tetra")) + " · " + num2(+r.slope), num2(+r.V), num2(+b.V), num2(+r.R), num2(+b.R)];
        }))}`, rows, ["polarisation", "nodes", "filters", "scattering"], '<a href="#read/borisov">2I / Borisov →</a>');
      }
      if (study === "kernels") {
        const fits = data.sys_uncertainty.filter((r) => r.kernel === val("kernel"));
        const rows = fits.filter((r) => r.kind === val("kind")).map((r) => {
          const base2 = fits.find((s) => s.position === r.position && s.kind === "diagonal");
          const meta2 = data.sys_kernels.find((s) => s.kernel === r.kernel && s.position === r.position);
          return { ...r, ...meta2, factorQ: String(+r.sdQ / +base2.sdQ), factorO: String(+r.sdOPR / +base2.sdOPR) };
        });
        const factors = ["factorO", "factorQ"].map((k, i) => ({ label: ["σOPR", "σQ"][i], points: rows.map((r) => [+r.position, +r[k]]) }));
        const limit = Math.max(2, Math.ceil(Math.max(...rows.flatMap((r) => [+r.factorO, +r.factorQ]))));
        return report2(
          tr2("Как связаны ошибки соседних измерений?", "How are neighbouring errors related?"),
          `
    <p>${tr2("Сравните три способа построения куба по одним кадрам JWST. Каждая строка отвечает одному положению телескопа. Меняя модель шума, мы сохраняем веса исходной подгонки и повторяем её 128 раз.", "Compare three ways to build cubes from the same JWST frames. Each row is one pointing. Changing the noise model preserves the baseline fit weights and repeats the fit 128 times.")}</p>
    ${table("G235H · 2025-12-22", ["№", "T · K", "σT", "OPR", "σOPR", "Q · 10²⁷ s⁻¹", "σQ", "r(OPR,Q)"], rows.map((r) => [r.position, ...["T_K", "sdT", "opr", "sdOPR", "Q27", "sdQ", "corrOQ"].map((k) => num2(+r[k], 5))]))}
    <p>${tr2("OPR — отношение орто- и пара-воды. Множители показывают изменение разброса относительно независимых ошибок. Шкала графика меняется вместе с выбором. Связи по x, y и длине волны оценены на соседних отсчётах континуума. Они могут включать остатки сигнала.", "OPR is the ortho-to-para ratio of water. Factors compare scatter against independent errors. The plot scale adapts to the selection. The x, y and wavelength correlations come from adjacent continuum samples and may contain residual signal.")}</p>
    ${legend(factors.map((s) => s.label))}
    ${plot(tr2("Разброс относительно независимого шума", "Scatter relative to independent noise"), tr2("Положение телескопа", "Pointing"), [1, 2, 3, 4], [0, limit / 2, limit], factors)}
    ${table(tr2("Связи и множители", "Correlations and factors"), ["№", "rₓ", "rᵧ", "rλ", "σOPR ×", "σQ ×"], rows.map((r) => [r.position, ...["rx", "ry", "rl", "factorO", "factorQ"].map((k) => num2(+r[k]))]))}`,
          rows,
          ["kernels", "uncertainty", "spectra", "lags"],
          '<a href="#read/comparison">G235H →</a>'
        );
      }
      if (study === "shifts") {
        const rows = data.sys_shifts.filter((r) => r.species === val("species") && r.method === val("interpolation"));
        const names2 = ["0%", "2%", "5%"];
        const series = ["0", "0.02", "0.05"].map((v, i) => ({ label: names2[i], points: rows.filter((r) => r.floor === v).map((r) => [+r.pixel, +r.DH_pct]) }));
        return report2(
          tr2("Как сдвиг шаблонов влияет на D/H?", "How does template alignment affect D/H?"),
          `
    <p>${tr2("Положительный сдвиг перемещает примеси к длинным волнам. Цвет показывает добавочную ошибку в долях шаблона метана. Для всех вариантов оставили 91 канал.", "Positive shifts move contaminants to longer wavelengths. Colours denote an extra error term relative to the methane template. All fits use the same 91 channels.")}</p>
    ${legend(names2)}${plot("D/H, %", tr2("Сдвиг в долях шага", "Shift in samples"), [-0.5, -0.25, 0, 0.25, 0.5], [3.6, 4, 4.4, 4.8, 5.2], series)}
    ${table("CH₄ + CH₃D", [tr2("Шаги", "Samples"), "Δλ, nm", tr2("Ошибка", "Term"), "T · K", "D/H, %", "χ²ν"], rows.map((r) => [num2(+r.pixel), num2(+r.nm, 5), num2(+r.floor * 100) + "%", num2(+r.T_K), num2(+r.DH_pct, 4), num2(+r.reduced, 2)]))}
    <p>${tr2("Диапазон сдвигов задан для проверки. Причину расхождения с журналом установить пока нельзя.", "These trial shifts do not establish the origin of the difference from the published value.")}</p>`,
          rows,
          ["shifts", "templates"],
          atlasLink
        );
      }
      if (study === "seasons") {
        const side = val("unit"), year = val("year");
        const maps2 = data.sys_seasons.filter((r) => r.date.startsWith(year) && r.side === side);
        const count = (e) => String(maps2.filter((r) => r.ecliptic === e).reduce((a, r) => a + +r.matches, 0));
        const pixels = data.sys_profiles.filter((r) => r.year === year && r.side === side && r.pixel === val("detector"));
        const stars = data.sys_standards.filter((r) => r.side === side && r.tilt === val("tilt"));
        const rows = [...maps2.map((r) => ({ ...r, source: "seasons" })), ...pixels.map((r) => ({ ...r, source: "profiles" })), ...stars.map((r) => ({ ...r, source: "standards" }))];
        const profiles2 = ["p25", "median", "p75"].map((k, i) => ({ label: ["p25", "p50", "p75"][i], points: pixels.map((r) => [(+r.lo + +r.hi) / 2, +r[k]]) }));
        return report2(
          tr2("Звёзды в двух сезонах SWAN", "Stellar checks in two SWAN seasons"),
          `
    <p>${tr2("Из 200 ярчайших направлений каждой карты считаем совпадения со звёздами TD-1 в пределах 1°. Результат зависит от начала отсчёта поворота.", "Count matches to TD-1 stars within 1° among the 200 brightest rays per map. The result depends on the roll reference.")}</p>
    <div class="phys-metrics">${metric(tr2("Солнечный север", "Solar north"), count("0")) + metric(tr2("Север эклиптики", "Ecliptic north"), count("1"))}</div>
    ${legend(profiles2.map((s) => s.label))}
    ${plot(tr2("Доля пика звезды по интервалам", "Fraction of the stellar peak by bin"), tr2("Расстояние до звезды, °", "Separation from star, °"), [0, 0.5, 1, 1.5, 2, 2.5], [-0.2, 0, 0.5, 1], profiles2)}
    ${table(tr2("Элемент ", "Pixel ") + val("detector"), [tr2("Угол, °", "Angle, °"), "n", "p25", "p50", "p75"], pixels.map((r) => [num2(+r.lo) + "–" + num2(+r.hi), r.n, ...["p25", "median", "p75"].map((k) => num2(+r[k], Math.abs(+r[k]) < 1e-3 ? 5 : 3))]))}
    <p>${tr2("Выше — доля пика звезды по расстоянию до центра. Ниже — отдельная проверка целого датчика. Наклон меняет пробный отклик на каждые 50 нм от Lyα. Сравните сигнал 2025/2015 и перевод отсчётов в рэлеи для обеих эпох.", "Above, a fraction of the stellar peak by separation. Below, an independent check of the entire sensor. The tilt changes trial response per 50 nm from Lyα. Compare the 2025/2015 count ratio and the two conversions into rayleighs.")}</p>
    ${table("CALSPEC · R / (count s⁻¹)", [tr2("Звезда", "Star"), "2025/2015", "2015", "2025"], stars.map((r) => [r.star, ...["ratio", "gain15", "gain25"].map((k) => num2(+r[k]))]))}`,
          rows,
          ["seasons", "profiles", "photometry", "standards", "response", "sky_files"],
          atlasLink
        );
      }
      if (study === "transport") {
        const rows = data.sys_transfer.filter((r) => r.nodes === "192" && r.km === val("birth") && r.b_kms === val("speed"));
        return report2(tr2("Насколько ярким должно быть кольцо?", "How bright should the ring be?"), `
    <p>${tr2("Сравните отношение яркости кольца 1–1,5″ к центру до 0,5″. Учитываем проекцию скорости на луч зрения и поглощение в одной линии воды. b задаёт ширину линии на уровне 1/e.", "Compare brightness in the 1–1.5″ ring to the central 0.5″. We account for projected expansion and absorption in one water line. The parameter b gives the line half-width at 1/e.")}</p>
    ${table("MIRI · H₂O", ["λ · μm", tr2("Прозрачная", "Thin"), tr2("Перенос", "Transfer"), tr2("Оценка 2.11", "2.11 proxy"), tr2("Измерено", "Observed")], rows.map((r) => ["um", "thin", "ratio", "proxy", "observed"].map((k) => num2(+r[k], 5))))}
    <p>${tr2("Функция источника считается постоянной. Распределение возбуждённых молекул и вычитание фона остаются неопределёнными.", "We assume a constant source function. Excitation and background subtraction remain uncertain.")}</p>`, rows, ["transfer"], atlasLink);
      }
      if (study === "neighbors") {
        const rows = data.sys_neighbors.filter((r) => r.T_K === val("cold") && r.width_nm === val("resolution") && r.response === val("wings"));
        return report2(tr2("Что попадает в окно 6,391 мкм?", "What falls in the 6.391 μm window?"), `
    <p>${tr2("В окне ±4 нм считаем центры переходов, суммируем силы поглощения с учётом размытия и указываем длину волны наибольшего вклада. Для крыльев заменяем 10% площади профилем Лоренца.", "Within ±4 nm count line centres, sum absorption strengths after blurring and locate the strongest weighted line. The wings option assigns 10% of the area to a Lorentzian.")}</p>
    ${table("HITRAN · 6.391 μm", [tr2("Форма", "Species"), "n", "λ · μm", tr2("см/молекулу", "cm/molecule"), tr2("Извне, %", "Outside, %")], rows.map((r) => [r.gas === "H218O" ? "H₂¹⁸O" : species(r.gas), r.inside, num2(+r.peak_um, 6), (+r.strength).toExponential(3), num2(100 * +r.outside / +r.strength, 3)]))}
    <p>${tr2("Наличие перехода в каталоге не доказывает присутствия газа в коме. Для прогноза излучения нужны данные о количестве и возбуждении молекул.", "A catalogue line does not establish a detection. Emission depends on abundances and excitation.")}</p>`, rows, ["neighbors", "molecules"], atlasLink);
      }
      if (study === "sampling") {
        const rows = data.sys_bands.filter((r) => r.carbon === val("carbonvol") && r.weight === val("quadrature") && r.fraction === val("dustpart"));
        return report2(
          tr2("Как влияют размеры и состав пыли 2I?", "How do size and composition affect 2I dust?"),
          `
    <p>${tr2("Усредняем по четырём независимым последовательностям поворотов. Сравните среднюю поляризацию и разброс в V и R с VLT при фазе 18,06°. Наклон задаёт распределение радиусов от 0,08 до 0,28 мкм.", "We average four independently scrambled orientation sets. Compare the mean and scatter in V and R with VLT at 18.06°. The slope describes the radius distribution from 0.08 to 0.28 μm.")}</p>
    ${table("P · %", [tr2("Форма", "Shape"), tr2("Наклон", "Slope"), "V", "SD V", "R", "SD R"], rows.map((r) => [r.shape === "chain" ? tr2("Цепочка", "Chain") : tr2("Тетраэдр", "Tetrahedron"), ...["slope", "V", "sdV", "R", "sdR"].map((k) => num2(+r[k], 4))]))}
    <p>VLT · V = −${num2(1.05)} ± ${num2(0.15)}% · R = −${num2(0.82)} ± ${num2(0.13)}%</p>`,
          rows,
          ["bands", "ensemble", "intensity"],
          '<a href="#read/borisov">2I / Borisov →</a>'
        );
      }
      if (study === "timing") {
        const key = val("kappa");
        const rows = data.repeat_rates.filter((r) => r.source === val("solar")).map((r) => ({ ...r, ...data.repeat_schedule.find((s) => s.date === r.date) }));
        const errors = rows.map((r) => 100 * Math.abs(+r[key] / +r.published - 1)).sort((a, b) => a - b);
        const names2 = [tr2("Статья", "Published"), tr2("Модель", "Model")];
        const series = ["published", key].map((k, i) => ({ label: names2[i], points: rows.map((r) => [(Date.parse(r.utc + "Z") - Date.UTC(2025, 10, 1)) / 864e5, +r[k]]) }));
        return report2(
          tr2("Когда SWAN наблюдал комету?", "When did SWAN observe the comet?"),
          `
    <p>${tr2("В версии 2.11 исправлена ориентация по звёздам TD-1. Время UTC взвешено по площади пересечения лучей с апертурой. Дата карты может отличаться. Показаны доли SU+Z и внешнего ряда обоих датчиков.", "Version 2.11 corrects the roll reference using TD-1 stars. UTC is weighted by footprint overlap. The map date can differ. The table gives the shares of SU+Z and of edge pixels across both sensors.")}</p>
    <div class="phys-metrics">${metric(tr2("Медиана |Q/Qст − 1|", "Median |Q/Qpub − 1|"), num2((errors[7] + errors[8]) / 2, 2) + "%") + metric(tr2("Масштаб Lyα", "Lyα scale"), num2(+rows[0].scale, 5))}</div>
    ${legend(names2)}${plot("Q · 10²⁸ s⁻¹", tr2("Дни с 1 ноября 2025", "Days since 1 Nov 2025"), [10, 20, 30, 40, 50], [0, 2, 4, 6], series)}
    ${table("SWAN · Q · 10²⁸ s⁻¹", [tr2("Карта", "Map"), "UTC · 2025", "+Z, %", tr2("Край, %", "Edge, %"), ...names2], rows.map((r) => [r.date.slice(5), r.utc.slice(5, 16).replace("T", " "), num2(+r.plus * 100, 1), num2(+r.edge * 100, 1), num2(+r.published), num2(+r[key])]))}
    <p>${tr2("Q делим на κ. У LYRA наблюдается деградация канала. После выравнивания по GOES-18 шкалы связаны. Подтвердить абсолютную калибровку или выбрать κ по этому сравнению нельзя.", "Q is divided by κ. The LYRA channel has degraded. Scaling to GOES-18 ties their amplitudes together. This comparison cannot establish the absolute calibration or select κ.")}</p>`,
          rows,
          ["schedule", "rates", "footprint", "lyra"],
          atlasLink
        );
      }
      if (study === "stars") {
        const rows = data.repeat_alignment.filter((r) => val("sensor") === "both" || r.side === val("sensor"));
        const hits = (key) => String(rows.filter((r) => r.ecliptic === key).reduce((s, r) => s + +r.matches, 0));
        const solar = tr2("Солнечный север", "Solar north"), ecl = tr2("Север эклиптики", "Ecliptic north");
        const pairs = rows.filter((r) => r.ecliptic === "1").map((r) => {
          const old = rows.find((s) => s.date === r.date && s.side === r.side && s.ecliptic === "0");
          return [r.date.slice(5), +r.side > 0 ? "+Z" : "−Z", old.matches, r.matches, num2(+old.error * 100, 2), num2(+r.error * 100, 2)];
        });
        return report2(tr2("Где должны быть видны 26 звёзд?", "Where should 26 stars appear?"), `
    <div class="phys-metrics">${metric(solar, hits("0")) + metric(ecl, hits("1"))}</div>
    <p>${tr2("Для каждой даты и датчика считаем, сколько из 200 ярчайших лучей попало в пределах 1° от звезды. Одну звезду можно увидеть многократно. Последние столбцы показывают ошибку относительно карты L2 для двух вариантов.", "For each sensor and date, count how many of the 200 brightest rays fell within 1° of a reference star. One star can contribute repeatedly. The final columns give the two errors relative to the L2 map.")}</p>
    ${table("TD-1 · 2025", [tr2("Дата", "Date"), "SU", solar, ecl, "Δ₁, %", "Δ₂, %"], pairs)}`, rows, ["alignment", "standards", "offsets"], atlasLink);
      }
      if (study === "pointings") {
        const key = val("quantity"), rows = data.repeat_water.filter((r) => r.center === val("centering"));
        const ref = data.repeat_scatter.find((r) => r.quantity === key);
        const mean2 = rows.reduce((a, r) => a + +r[key], 0) / rows.length;
        const sd = Math.sqrt(rows.reduce((a, r) => a + (+r[key] - mean2) ** 2, 0) / (rows.length - 1));
        return report2(
          tr2("Повторяется ли оценка по четырём спектрам?", "Do four spectra agree?"),
          `
    <div class="phys-metrics">${metric(tr2("Среднее", "Mean"), num2(mean2, 5)) + metric(tr2("Разброс", "Sample SD"), num2(sd, 5)) + metric(tr2("ERR по профилю", "ERR at fitted centre"), num2(+ref.noise, 5))}</div>
    ${table("G235H · 2025-12-22", ["№", "x", "y", "T · K", "OPR", "Q · 10²⁷ s⁻¹", "χ²ν"], rows.map((r) => [r.position, ...["cx", "cy", "T_K", "opr", "Q27", "chi2"].map((k) => num2(+r[k], 5))]))}
    <p>${tr2("Для центра по профилю есть 512 подгонок со случайным шумом. Они не учитывают корреляции. Отдельно сравниваем карты по 305 общим ячейкам. Интерполяция сглаживает шум.", "The 512 refits at fitted centres assume independent errors. Separately, 305 matched cells test map registration. Interpolation smooths noise.")}</p>
    ${table(tr2("Карты · выбранная величина", "Maps · selected quantity"), [tr2("Округление · RMS", "Rounded RMS"), tr2("Интерполяция · RMS", "Interpolated RMS"), tr2("Разброс средних", "SD of means"), tr2("Ошибка разности версий", "SE across versions")], [["rms_integer", "rms_profile", "maps_sd", "block4"].map((k) => num2(+ref[k], 5))])}`,
          rows,
          ["water", "scatter", "cells", "draws", "inputs"],
          atlasLink
        );
      }
      if (study === "edge") {
        const rows = data.repeat_methane.filter((r) => r.center === val("centering") && r.visit === val("point"));
        const values = rows.filter((r) => r.position === "1").map((r) => [
          r.offset,
          num2(+r.um, 8),
          +r.offset < 0 ? tr2("Да", "Yes") : tr2("Нет", "No"),
          ...rows.filter((s) => s.offset === r.offset).map((s) => num2(+s.raw_uJy, 2))
        ]);
        return report2(
          tr2("Что видно у края маски?", "What lies at the mask edge?"),
          `
    <p>${tr2("Четыре экспозиции до вычитания примесей. Нулевой канал лежит на 3,31495139 мкм после сдвига +0,399 нм. Пять точек слева исключены из подгонки. Наклон сам по себе не указывает на дефект канала.", "Four exposures before removing contaminants. Channel zero falls at 3.31495139 μm after a +0.399 nm shift. Five samples to the left are masked in the fit. A slope alone cannot identify a defective channel.")}</p>
    ${table("G395H · 2025-12-23 · μJy", ["Δ", "λ · μm", tr2("Маска", "Masked"), "1", "2", "3", "4"], values)}`,
          rows,
          ["methane", "inputs"],
          atlasLink
        );
      }
      if (study === "fluor") {
        const rows = data.repeat_windows.filter((r) => r.width_nm === val("lsf"));
        return report2(
          tr2("Объясняет ли вода яркость кольца?", "Can water explain the bright ring?"),
          `
    <p>${tr2("Для каждого окна ±4 нм выбираем ширину спектрального отклика и масштаб выделения воды. Показываем число пиков, вклад за границами окна и отношение яркости кольца к центру после размытия по звезде.", "Choose a spectral width and water release scale for each ±4 nm window. Compare peak counts, contributions from outside the window and ring-to-core ratios after stellar blurring.")}</p>
    ${table("MIRI · H₂O", ["λ · μm", tr2("Пики", "Peaks"), tr2("Извне, %", "Leak, %"), "τ", tr2("Модель", "Model"), tr2("Данные", "Observed")], rows.map((r) => [num2(+r.um), r.peaks, num2(+r.leak * 100, 4), num2(+r.tau), num2(+r[val("halo")]), num2(+r.measured)]))}
    <p>${tr2("Оценка τ по двум расчётам PSG условно отнесена к радиусу 0,25″. Другие молекулы в расчёт не входят.", "The optical depth inferred from two PSG runs is assigned to 0.25″ by assumption. Other molecules are omitted.")}</p>`,
          rows,
          ["windows", "fluorescence", "spectrum"],
          atlasLink
        );
      }
      if (study === "orders") {
        const rows = data.repeat_polar.filter((r) => r.shape === val("geometry") && r.grid === val("mixture") && r.fraction === val("portion"));
        const values = rows.filter((r) => r.rotations === "512").map((r) => [
          r.band,
          +r.slope ? num2(+r.slope) : "—",
          r.order,
          ...rows.filter((s) => s.band === r.band && s.slope === r.slope && s.order === r.order).map((s) => num2(+s.pol_pct, 4))
        ]);
        return report2(
          tr2("Устойчив ли знак поляризации?", "Is the polarisation sign stable?"),
          `
    <p>${tr2("Сравните предсказания для силиката при трёх числах поворотов. Порядок задаёт число мультиполей, наклон — распределение размеров. Для одного радиуса наклон не нужен.", "Compare silicate predictions at three orientation counts. The order sets the multipole truncation and the slope sets the size distribution. Single-size models have no slope.")}</p>
    ${table("2I · P, % · 18.06°", [tr2("Фильтр", "Band"), tr2("Наклон", "Slope"), tr2("Порядок", "Order"), "512", "1 024", "2 048"], values)}
    <p>VLT · V = −${num2(1.05)} ± ${num2(0.15)}% · R = −${num2(0.82)} ± ${num2(0.13)}%</p>`,
          rows,
          ["polar", "scattering"],
          '<a href="#read/borisov">2I / Borisov →</a>'
        );
      }
      if (study === "blocks") {
        const rows = data.blocks.filter((r) => r.block === val("block") && r.quantity === val("quantity"));
        const inner = rows.find((r) => r.lo === "0" && r.hi === "10");
        const lags = data.lags.filter((r) => r.lag === "1" || +r.dx + +r.dy === 1);
        return report2(
          tr2("Меняется ли вывод о воде при повторной обработке?", "Does reprocessing change the water estimate?"),
          `
    <div class="phys-metrics">${metric(tr2("В пределах 1″", "Within 1″"), inner.n + tr2(" ячеек", " cells")) + metric("Δ · 3.0.0 − 1.20.2", num2(+inner.delta, 4)) + metric(tr2("Ошибка Δ", "SE of Δ"), num2(+inner.se, 4))}</div>
    <p>${tr2("Для двух кубов G235H выбраны общие ячейки и длины волн. Вычитаем повторную обработку из архивной. Увеличьте блок, чтобы учесть связь соседних ячеек. Последняя строка объединяет три внутренних кольца.", "Both G235H cubes use matched cells and wavelengths. We subtract the replay from the archive. Increase the block size to group nearby cells. The last row combines the inner three rings.")}</p>
    ${table("JWST · G235H", [tr2("Радиус, ″", "Radius, ″"), "n", "1.20.2", "3.0.0", "Δ", "SE", "SE min", "SE max"], rows.map((r) => [num2(+r.lo / 10) + "–" + num2(+r.hi / 10), r.n, ...["replay", "archive", "delta", "se", "low", "high"].map((k) => num2(+r[k], 4))]))}
    <p>${tr2("Диапазон ошибки отражает только сдвиг границ блоков. Внизу показана медианная корреляция остатков между соседними спектрами или каналами. В неё входят погрешности модели.", "The SE range reflects moving the block boundaries only. Median correlations of residuals between adjacent cells or channels below include model errors.")}</p>
    ${table(tr2("Связь остатков", "Residual correlations"), [tr2("Версия", "Version"), "Δx", "Δy", tr2("Каналы", "Lag"), tr2("Пары", "Pairs"), "r"], lags.map((r) => [r.version, r.dx, r.dy, r.lag, r.pairs, num2(+r.median)]))}`,
          rows,
          ["blocks", "lags", "paired", "ramps", "references", "dark1"],
          atlasLink
        );
      }
      if (study === "visits") {
        const rows = data.visits.filter((r) => r.degree === val("poly") && r.thin === val("thin"));
        return report2(
          tr2("Как связаны измерения CO₂ и воды?", "How do CO₂ and water vary together?"),
          `
    <p>${tr2("Из пяти пар наблюдений 23 декабря составляем все 3 125 выборок с возвращением. Для отношения средних R сравните стандартную ошибку без связи и с учётом пар, затем границы центральных 68% выборок.", "We enumerate all 3,125 resamples of the five paired observations on 23 December. For the ratio of means R, compare the independent and paired standard errors with the central 68% of resamples.")}</p>
    ${table("CO₂ / H₂O", ["T · K", "r", "R", tr2("Среднее отношений", "Mean ratio"), tr2("Без связи", "Independent SE"), tr2("Парная", "Paired SE"), "p16", "p84"], rows.map((r) => ["T_K", "corr", "ratio", "mean_ratio", "naive", "paired", "p16", "p84"].map((k) => num2(+r[k], 4))))}
    <p>${tr2("Визиты покрывают часть кольца. Их разброс не объясняет, почему в таблице статьи указано 1,03, а в тексте получается 0,955.", "The visits cover part of the annulus. Their scatter cannot resolve the difference between 1.03 in the published table and 0.955 from the text.")}</p>`,
          rows,
          ["visits"],
          '<a href="#claim/dec-ratio">C03 →</a>'
        );
      }
      if (study === "influence") {
        const rank = val("rank");
        const rows = data.influence.filter((r) => r.floor === val("floor")).sort((a, b) => Math.abs(+b[rank]) - Math.abs(+a[rank]));
        const base2 = data.blends.find((r) => r.floor === val("floor") && r.species === "all");
        return report2(
          tr2("Какой канал сильнее меняет D/H?", "Which channel moves D/H most?"),
          `
    <div class="phys-metrics">${metric(tr2("Все 92 канала", "All 92 channels"), num2(+base2.DH_pct) + "%") + metric(tr2("Первый в списке", "Top sample"), num2(+rows[0].um, 6) + " μm")}</div>
    <p>${tr2("Меняйте сортировку между сдвигом D/H при исключении одной точки и вкладом в χ² полного решения. Показаны первые десять из 92 каналов. Большое влияние само по себе не повод удалять точку.", "Switch between D/H change after omitting a point and its contribution to the full χ². Ten of 92 channels are shown. High influence alone does not justify rejection.")}</p>
    ${table("CH₄ + CH₃D", ["λ · μm", "z", "χ² · %", tr2("Без точки, %", "Omitted D/H, %"), tr2("Δ, п.п.", "Δ, pp")], rows.slice(0, 10).map((r) => [num2(+r.um, 6), num2(+r.z), num2(+r.share * 100), num2(+r.omit_DH), num2(+r.delta_pp, 4)]))}
    <p>${tr2("Проверка шаблонов с квадратичным фоном. В статье опубликовано 3,18 ± 0,30%.", "Template test with a quadratic baseline. Published value 3.18 ± 0.30%.")}</p>`,
          rows,
          ["influence", "blends"],
          atlasLink
        );
      }
      if (study === "depth") {
        const rows = data.depth.filter((r) => r.rho_as === val("rho") && r.b_kms === val("width"));
        const sky = data.background.filter((r) => +r.um === 6.391 && r.common === "1" && r.edge_nm === "6" && r.sky === "median");
        return report2(
          tr2("Как различить поглощение и ошибку фона?", "Opacity or baseline uncertainty?"),
          `
    <p>${tr2("Для сильнейшего по интегральной интенсивности перехода в каждом окне оценена толщина в центре линии в холодном равновесном газе. Меняйте расстояние до ядра ρ и доплеровскую ширину b. Модель не учитывает флуоресценцию.", "Line-centre depth assumes cold gas in equilibrium and uses the strongest integrated transition in each window. Vary the projected distance ρ and Doppler width b. Fluorescence is omitted.")}</p>
    ${table("H₂O · LTE", [tr2("Окно, мкм", "Window, μm"), "T · K", "λ₀ · μm", "J Kₐ Kc", "τ₀"], rows.map((r) => [num2(+r.um), num2(+r.T_K), num2(+r.rest_um, 6), r.upper.replaceAll("_", " ") + " ← " + r.lower.replaceAll("_", " "), (+r.tau).toExponential(3)]))}
    <p>${tr2("На 6,391 мкм доступно 223 из 236 ячеек кольца. Парабола вместо прямой уменьшает остаток в центре и меняет отношение.", "At 6.391 μm, 223 of 236 annulus cells are available. A quadratic baseline reduces the central residual and changes the ratio.")}</p>
    ${table("6.391 μm · MJy/sr × nm", [tr2("Степень", "Degree"), tr2("Центр", "Core"), tr2("Кольцо", "Ring"), tr2("Отношение", "Ratio")], sky.map((r) => [r.degree, num2(+r.core), num2(+r.ring), num2(+r.ratio)]))}`,
          rows,
          ["depth", "background"],
          atlasLink
        );
      }
      if (study === "scan") {
        const key = val("scale");
        const rows = data.scan.filter((r) => r.steps === "16" && r.goes === val("goes") && Boolean(+r.lag_d) === Boolean(+val("lag"))).sort((a, b) => a.utc.localeCompare(b.utc));
        const errors = rows.map((r) => 100 * Math.abs(+r[key] / +r.published - 1)).sort((a, b) => a - b);
        const names2 = [tr2("Статья", "Published"), tr2("Модель", "Model")];
        const series = ["published", key].map((k, i) => ({ label: names2[i], points: rows.map((r) => [(Date.parse(r.utc + "Z") - Date.UTC(2025, 10, 1)) / 864e5, +r[k]]) }));
        return report2(
          tr2("Архив SWAN · версия 2.10", "SWAN archive · version 2.10"),
          `
    <p><strong>${tr2("В этой версии неверно выбрана ориентация аппарата. Сравнение со звёздами изменило времена и состав наблюдений.", "The old pointing model used the wrong roll reference. Stellar registration changed the times and sensor assignments.")}</strong> <a href="#compare/repeat">${tr2("Исправленные результаты", "Corrected results")} →</a></p>
    <div class="phys-metrics">${metric(tr2("Медиана |Q/Qст − 1|", "Median |Q/Qpub − 1|"), num2((errors[7] + errors[8]) / 2, 1) + "%") + metric(tr2("Максимум |Δt|, ч", "Max |Δt|, h"), num2(Math.max(...rows.map((r) => Math.abs(+r.shift_h))), 2))}</div>
    <p>${tr2("Вместо середины карты используем медиану времён попадания лучей в апертуру. Указаны датчик, сдвиг времени и сдвиг солнечного ряда в сутках. Q делится на κ. Сравните два спутника и допущение о вращении Солнца.", "Use the median time of ray centres in the aperture. Compare sensors, offsets from map midpoint and solar series shifts in days. Divide Q by κ. Try both satellites and the solar rotation assumption.")}</p>
    ${legend(names2)}${plot("Q · 10²⁸ s⁻¹", tr2("Дни с 1 ноября 2025", "Days since 1 Nov 2025"), [10, 20, 30, 40, 50], [0, 2, 4, 6], series)}
    ${table("SWAN · Q · 10²⁸ s⁻¹", ["UTC · 2025", "SU", "Δt · h", "Δ☉ · d", ...names2], rows.map((r) => [r.utc.slice(5, 16).replace("T", " "), +r.side > 0 ? "+Z" : "−Z", num2(+r.shift_h, 2), num2(+r.lag_d, 2), num2(+r.published), num2(+r[key])]))}
    <p>${tr2("Расчёт условный. Два прибора EXIS могут иметь общую систематику. Время лучей приближённое, яркость взята из общей карты L2.", "Conditional model. The EXIS instruments can share biases. Ray times are approximate and brightness comes from a merged L2 map.")}</p>`,
          rows,
          ["scan", "passages", "gains", "rays", "goes19"],
          atlasLink
        );
      }
      if (study === "precision") {
        const rows = data.precision.filter((r) => r.shape === val("geometry") && r.carbon === val("graphite") && r.fraction === val("fraction"));
        const values = rows.filter((r) => r.rotations === "512").map((r) => {
          const sample = rows.filter((s) => r.slope === s.slope && r.band === s.band);
          return [r.band + " · " + num2(+r.slope), ...sample.map((s) => num2(+s.pol_pct, 4)), num2(+r.pol_pct - +sample[1].pol_pct, 4)];
        });
        return report2(
          tr2("Сколько ориентаций достаточно?", "How many orientations suffice?"),
          `
    <p>${tr2("Каждая строка задаёт фильтр и показатель распределения размеров s. Слева направо растут порядок мультиполей и число ориентаций. Δ показывает изменение при переходе со 128 на 512 ориентаций в процентных пунктах.", "Each row gives a filter and size exponent s. Multipole order and orientation count increase from left to right. Δ is the change from 128 to 512 orientations in percentage points.")}</p>
    ${table("P · % · 18.06°", [tr2("Полоса · s", "Band · s"), "5 / 128", "8 / 128", "8 / 512", "Δ"], values)}
    <p>${tr2("VLT измерил −1,05 ± 0,15% в V и −0,82 ± 0,13% в R. Все 72 расчёта при 512 ориентациях дают положительный знак. Сходимость для всей сетки не установлена.", "VLT measured −1.05 ± 0.15% in V and −0.82 ± 0.13% in R. All 72 predictions at 512 orientations are positive. Convergence across the grid remains unproven.")}</p>`,
          rows,
          ["precision", "terms"],
          '<a href="#read/borisov">2I / Borisov →</a>'
        );
      }
      if (study === "temperature") {
        const key = val("layer");
        const rows = data.zones.filter((r) => (r.thin === "1" ? "thin" : r.degree === "3" ? "cubic" : +r.shift_nm === 0 ? "raw" : "base") === val("model"));
        const colors = ["#22385b", "#27587c", "#28818a", "#3ba796", "#86cab3", "#f3dd8a", "#ffad50", "#e66b36"];
        const limits = key === "opr" ? [2, 2.3, 2.5, 2.7, 2.9, 3.1, 3.5] : key === "T_K" ? [9, 12, 15, 18, 21, 24, 27] : [0.3, 0.5, 0.7, 0.9, 1.2, 1.5, 2];
        const caption = document.querySelector("#cmp-layer").selectedOptions[0].text;
        const pixels = data.spaxels.map((r) => {
          const fill = colors[limits.filter((n2) => +r[key] >= n2).length];
          return `<rect x="${(17 + +r.x) * 8}" y="${(17 - +r.y) * 8}" width="8" height="8" fill="${fill}" data-x="${r.x}" data-y="${r.y}"/>`;
        });
        return report2(
          tr2("Как меняется вода с расстоянием от ядра?", "How does water change away from the nucleus?"),
          `
    <div class="phys-metrics">${metric("JWST · G235H", "22.12.2025") + metric(tr2("Орто / пара внутри 1″", "Ortho / para within 1″"), num2(2.699)) + metric(tr2("Q · 1,6–1,8″", "Q · 1.6–1.8″"), num2(+rows.at(-1).Q27) + " × 10²⁷ s⁻¹")}</div>
    <div class="cmp-flight"><figure class="cmp-water"><figcaption>${caption} · ${tr2("основная модель", "reference model")}</figcaption>
    <svg viewBox="-4 -4 288 328" role="img" aria-label="${caption} · 35 × 35 · 0.1″">
     ${pixels.join("")}<g id="cmp-marker" pointer-events="none"><circle r="6" fill="none" stroke="black" stroke-width="4"/><circle r="6" fill="none" stroke="white" stroke-width="2"/></g>
     ${colors.map((c, i) => `<rect x="${i * 35}" y="288" width="35" height="9" fill="${c}"/>`).join("")}
     ${limits.map((l, i) => `<text x="${(i + 1) * 35}" y="315" text-anchor="middle">${num2(l)}</text>`).join("")}
    </svg></figure><div class="cmp-probe"><h3>${tr2("Параметры в точке", "Pixel properties")}</h3>
    <p>${tr2("Коснитесь карты или измените координаты стрелками на ползунках. Один шаг равен 0,1″. Начало координат в центре, x растёт вправо, y вверх.", "Tap the map or use the arrow keys on the sliders. One step is 0.1″ from the centre, x right and y up.")}</p>
    ${["x", "y"].map((axis) => `<label>${axis}<input id="cmp-${axis}" type="range" min="-17" max="17" value="0"></label>`).join("")}
    <output id="cmp-pixel" for="cmp-x cmp-y"></output>
    <p>${tr2("Карта показывает 1 004 пространственных элемента. Две подгонки упираются в границу модели. В таблице заново подбираем параметры по среднему спектру каждой зоны. Переключатель расчёта меняет таблицу и Q над картой.", "The map shows 1,004 spaxels. Two fits reach a model boundary. We refit each zone’s mean spectrum. The zone model changes the table and Q above the map.")}</p></div></div>
    ${table(
            tr2("Средние спектры · Q в 10²⁷ с⁻¹", "Zone spectra · Q in 10²⁷ s⁻¹"),
            ["ρ · ″", "T · K", "N · 10¹⁸ m⁻²", "OPR", "Q", "χ²ν"],
            rows.map((r) => [num2(+r.inner_px / 10) + "–" + num2(+r.outer_px / 10), ...["T_K", "N18", "opr", "Q27", "chi2_red"].map((k) => num2(+r[k]))])
          )}
    <p>${tr2("Разброс OPR внутри 1″ равен 0,115. Соседние измерения связаны. Перевод плотности в Q предполагает стационарное изотропное истечение со скоростью 310 м/с.", "OPR scatter within 1″ is 0.115. Neighbouring pixels are correlated. Converting column density to Q assumes steady isotropic outflow at 310 m/s.")}</p>`,
          rows,
          ["spaxels", "zones", "g235", "models"],
          atlasLink
        );
      }
      if (study === "ratio23") {
        const rows = data.quotient.filter((r) => r.degree === val("poly") && r.T_water === val("heat") && r.thin_CO2 === val("opacity"));
        const sum = (k) => rows.reduce((s, r) => s + +r[k], 0);
        return report2(
          tr2("Почему два средних дают разные отношения?", "Why do the two averages disagree?"),
          `
    <div class="phys-metrics">${metric(tr2("Среднее отношений", "Average of ratios"), num2(sum("ratio") / rows.length)) + metric(tr2("Отношение средних", "Ratio of averages"), num2(sum("QC27") / sum("QW27")))}</div>
    <p>${tr2("23 декабря 2025. В таблице 1 напечатано 1,03, в §4.1 указано 0,955. Деление сумм даёт больший вес визитам с более высоким выходом воды. Нет данных, чтобы приписать расхождение в статье этому эффекту.", "23 December 2025. Table 1 prints 1.03 and §4.1 gives 0.955. Dividing sums gives greater weight to visits with higher water production. There is no evidence that this explains the published discrepancy.")}</p>
    ${table(
            "Q · 10²⁷ s⁻¹",
            [tr2("Визит", "Visit"), "T (CO₂) · K", "Q (CO₂)", "Q (H₂O)", "CO₂ / H₂O", tr2("Граница", "Boundary")],
            rows.map((r) => [r.visit, num2(+r.T_CO2), num2(+r.QC27), num2(+r.QW27), num2(+r.ratio), +r.boundary ? tr2("да", "yes") : tr2("нет", "no")])
          )}
    <p>${tr2("Спектры покрывают часть кольца. Температуру воды задаём по другому дню. Для сравнения нужны совместные ошибки и полная пространственная выборка.", "The spectra cover part of an annulus. Water temperature comes from another day. Comparison requires joint errors and complete spatial coverage.")}</p>`,
          rows,
          ["quotient", "band_models"],
          '<a href="#claim/dec-ratio">C03 →</a>'
        );
      }
      if (study === "isotopes") {
        const rows = data.joint.filter((r) => val("error") === "all" || r.floor === val("error"));
        return report2(
          tr2("Насколько устойчив D/H в метане?", "How stable is methane D/H?"),
          `
    <p>${tr2("Одна температура для CH₄ и CH₃D, 92 канала. К ошибкам добавляем в квадратуре долю яркости CH₄. Меняем знак остатков блоками по четыре канала 600 раз. Интервал охватывает центральные 68% реализаций.", "CH₄ and CH₃D share a temperature across 92 channels. We add a fraction of CH₄ brightness in quadrature to the errors. We flip residual signs in blocks of four channels 600 times. The interval spans the central 68% of trials.")}</p>
    ${table(tr2("Совместная подгонка", "Joint fit"), [tr2("Фон", "Degree"), "σ +", "T · K", "D/H · %", "16–84%", "ρ(T, D/H)", "χ²ν"], rows.map((r) => [r.degree, num2(+r.floor * 100) + "%", num2(+r.T_K, 2), num2(+r.DH_pct, 2), interval(num2(+r.p16, 2), num2(+r.p84, 2)), num2(+r.corr_T_DH), num2(+r.chi2_red, 1)]))}
    <p>${tr2("Даже минимальный приведённый χ² равен 13. Эти интервалы не учитывают всех систематических ошибок. Для сравнения используем журнальный результат 3,18 ± 0,30%.", "Even the lowest reduced χ² is 13. These intervals omit systematic errors. We keep the journal value of 3.18 ± 0.30% for comparison.")}</p>`,
          rows,
          ["joint", "covariance"],
          '<a href="https://doi.org/10.1038/s41550-026-03002-5">C86 ↗</a>'
        );
      }
      if (study === "star") {
        const rows = data.blur.filter((r) => r.length_km === val("release")).sort((a, b) => +a.um - +b.um);
        const names2 = [tr2("Измерение", "Measured"), tr2("Тонкий слой", "Thin limit"), "τ = 3"];
        const series = ["measured", "thin", "tau3"].map((key, i) => ({ label: names2[i], scatter: true, points: rows.map((r) => [+r.um, +r[key], "", r.um + " μm · " + num2(+r[key])]) }));
        return report2(
          tr2("Сколько света попадает в кольцо?", "How much light reaches the annulus?"),
          `
    <p>${tr2("Делим среднюю яркость на 1–1,5″ на яркость внутри 0,5″. Для каждой длины волны измеряем размытие по звезде HD 163466. На графике два визита MIRI. Сравниваем с заданными оптическими толщинами при 0,25″.", "Divide the mean brightness at 1–1.5″ by that inside 0.5″. We measure blurring at each wavelength on HD 163466. The chart combines two MIRI visits and compares assumed optical depths at 0.25″.")}</p>
    ${legend(names2)}${plot(tr2("Кольцо / центр", "Annulus / core"), "λ · μm", [6, 6.3, 6.6, 6.9], [0, 0.3, 0.6, 0.9, 1.2], series)}
    ${table(
            "JWST · MIRI",
            ["λ · μm", tr2("Визит", "Visit"), "r₈₀ · ″", names2[0], names2[1], "τ = 0.3", "τ = 1", "τ = 3", tr2("Подбор τ", "Fitted τ")],
            rows.map((r) => [num2(+r.um), r.visit, ...["r80_as", "measured", "thin", "tau03", "tau1", "tau3", "tau_match"].map((k) => r[k] ? num2(+r[k]) : "—")])
          )}
    <p>${tr2("Прочерк означает, что при τ от 0 до 10 совпадения нет. Несколько распределений воды дают близкий профиль. Оптическая толщина конкретного перехода остаётся неизвестной.", "A dash means no match for τ from 0 to 10. Different water distributions give similar profiles. The opacity of each transition remains unknown.")}</p>`,
          rows,
          ["blur", "psf"],
          atlasLink
        );
      }
      if (study === "hydrogen") {
        const key = val("process");
        const rows = data.hydrogen.filter((r) => r.history === val("source")).map((r) => ({ ...r, gap_s: data.sensors.find((s) => s.date === r.date).gap_s }));
        const errors = rows.map((r) => 100 * Math.abs(+r[key] / +r.published - 1)).sort((a, b) => a - b);
        const names2 = [tr2("Статья", "Published"), tr2("Модель", "Model")];
        const series = ["published", key].map((k, i) => ({ label: names2[i], points: rows.map((r) => [(Date.parse(r.date) - Date.UTC(2025, 10, 1)) / 864e5, +r[k]]) }));
        return report2(
          tr2("Как движение атомов меняет оценку выхода воды?", "How does atomic motion affect the water estimate?"),
          `
    <div class="phys-metrics">${metric(tr2("Медиана |Q/Qст − 1|", "Median |Q/Qpub − 1|"), num2((errors[7] + errors[8]) / 2, 1) + "%") + metric(tr2("Частиц на момент", "Particles per epoch"), "131 072")}</div>
    <p>${tr2("Проверяем условную абсолютную шкалу без подгонки по ноябрю. Сравните центр солнечной линии Lyα с освещением движущихся атомов, затем добавьте давление света. В вариантах с κ делим Q на 1,28.", "Test a conditional absolute scale without fitting November. Compare solar Lyα line centre with illumination of moving atoms, then add radiation pressure. Options with κ divide Q by 1.28.")}</p>
    ${legend(names2)}${plot("Q · 10²⁸ s⁻¹", tr2("Дни с 1 ноября 2025", "Days since 1 Nov 2025"), [10, 20, 30, 40, 50], [0, 2, 4, 6], series)}
    ${table("SOHO / SWAN · 2025", [tr2("Дата", "Date"), "vᵣ · km/s", "g · 10⁻³ s⁻¹", names2[0], names2[1], tr2("Разрыв, ч", "Gap, h")], rows.map((r) => [r.date.slice(5), num2(+r.vr_kms, 2), num2(+r.g_comet * 1e3), num2(+r.published), num2(+r[key]), num2(+r.gap_s / 3600, 2)]))}
    <p>${tr2("g дано для скорости ядра. Разрыв между отсчётами двух сенсоров 15 декабря достигает 15,91 ч. Поток взят с общей карты. Используем полосу GOES шириной 1 нм, без поправки на солнечную долготу.", "g is shown at the nucleus velocity. The scan gap on 15 December reaches 15.91 h. Flux comes from the merged map. We use a 1 nm GOES band without a solar longitude correction.")}</p>`,
          rows,
          ["hydrogen", "solar", "sensors"],
          atlasLink
        );
      }
      if (study === "cluster") {
        const rows = data.aggregate.filter((r) => r.shape === val("shape") && r.fraction === val("fine"));
        const checks = data.orientations.filter((r) => r.shape === val("shape") && r.fraction === val("fine"));
        const entry = (r, b) => checks.find((c) => c.band === b && c.radius_um === r.radius_um && r.coupled === "1");
        const pol = (r, b) => {
          const check = entry(r, b);
          return num2(+r["P" + b + "18_06"], 2) + (check ? " / " + num2(+check.sample1024, 2) : "");
        };
        return report2(
          tr2("Удаётся ли предсказать знак поляризации 2I?", "Can we predict the sign of polarisation for 2I?"),
          `
    <p>${tr2("Контроль при 18,06° даёт V = −1,05 ± 0,15% и R = −0,82 ± 0,13%. На 106 ГГц измерено 8 ± 6 мкЯн. Ни одна из этих точек не участвовала в настройке.", "At 18.06° the controls give V = −1.05 ± 0.15% and R = −0.82 ± 0.13%. The flux at 106 GHz is 8 ± 6 μJy. All three points were withheld.")}</p>
    ${table("VLT · % / ALMA · μJy", [tr2("Радиус, мкм", "Radius, μm"), tr2("Связь", "Coupled"), "V · %", "R · %", "106 GHz", "Σχ²"], rows.map((r) => [num2(+r.radius_um), r.shape === "single" ? "—" : +r.coupled ? tr2("да", "yes") : tr2("нет", "no"), pol(r, "V"), pol(r, "R"), num2(+r.flux106, 4), num2(+r.score, 1)]))}
    <p>${tr2("Связь учитывает повторное рассеяние между четырьмя сферами. Через косую черту даны результаты для 256 и 1 024 ориентаций. Знак может зависеть от сетки. Сумма квадратов нормированных отклонений относится к семи оптическим и трём радиоточкам. Даже минимум превышает 1 270.", "Coupling allows multiple scattering between four spheres. A slash separates results for 256 and 1,024 orientations. The sign can depend on sampling. The squared normalised residuals sum over seven optical and three radio points. Even the minimum exceeds 1,270.")}</p>`,
          rows.map((r) => ({ ...r, V1024: entry(r, "V")?.sample1024 || "", R1024: entry(r, "R")?.sample1024 || "" })),
          ["aggregate", "orientations", "phase", "indices", "continuum"],
          '<a href="#read/borisov">2I / Borisov →</a>'
        );
      }
      if (study === "maps") {
        const rows = data.recovery.filter((r) => +r.radius_km === +val("aperture") * 1e6 && r.history === val("history"));
        const test = rows.filter((r) => r.train === "0");
        const errors = test.map((r) => Math.abs(+r.relative_error) * 100).sort((a, b) => a - b);
        const names2 = [tr2("Статья", "Published"), tr2("Расчёт", "Scaled estimate")];
        const series = ["published", "scaled_Q"].map((key, i) => ({ label: names2[i], points: rows.map((r) => [(Date.parse(r.date) - Date.UTC(2025, 10, 1)) / 864e5, +r[key]]) }));
        const result = rows.map((r) => ({ ...r, ...data.signal.find((s) => s.date === r.date && s.radius_km === r.radius_km) }));
        const field2 = data.fields.filter((r) => r.date === val("map-date"));
        const selectedMap = result.find((r) => r.date === val("map-date"));
        return report2(
          tr2("Можно ли перенести ноябрьскую шкалу на декабрь?", "Does the November scale transfer to December?"),
          `
    <div class="phys-metrics">${metric(tr2("Карт для настройки", "Calibration maps"), "7") + metric(tr2("Для проверки", "Test maps"), "9") + metric(tr2("Медианная ошибка по модулю", "Median absolute error"), num2(errors[4], 1) + "%")}</div>
    <p>${tr2("Взяли сигнал вдоль пути кометы в картах Lyα и настроили общий масштаб по первым семи датам. После вертикальной линии шкала фиксирована. Показатели степенного закона взяты из статьи. Абсолютный выход воды требует раздельной калибровки сенсоров и солнечного спектра.", "We measured Lyα along the comet track and set the scale on the first seven dates. The scale stays fixed after the vertical line. Power-law exponents come from the paper. Absolute rates require separate sensor calibration and the solar spectrum.")}</p>
    <div class="cmp-flight"><div>${legend(names2)}${plot("Q · 10²⁸ s⁻¹", tr2("Сутки с 1 ноября 2025 г. (1 ноября = 0)", "Days since 1 November 2025 (1 Nov = 0)"), [10, 20, 30, 40, 50], [0, 2, 4, 6], series, 30)}</div>
    ${skyMap(selectedMap, field2)}</div>
    ${table(
            tr2("Карты SWAN · 2025", "SWAN maps · 2025"),
            ["UTC", tr2("Сигнал", "Signal"), tr2("Контроль", "Control"), "Q · Tan", "Q · " + tr2("расчёт", "scaled"), "Δ (%)"],
            result.map((r) => [r.mid_utc.slice(5, 16).replace("T", " "), num2(+r.signal, 1), num2(+r.control, 1), num2(+r.published), num2(+r.scaled_Q), num2(100 * +r.relative_error, 1)])
          )}
    <p>${tr2("Сигнал и медиана шести контрольных апертур даны в единицах карты × градус². Δ — отклонение расчёта от публикации.", "Signal and median of six controls in map units × deg². Δ is relative to the paper.")}</p>`,
          result,
          ["signal", "recovery", "maps", "soho", "fields"],
          '<a href="#claim/swan-15">SWAN · C89 →</a>'
        );
      }
      if (study === "beam") {
        const rows = data.transfer.filter((r) => r.visit === val("epoch") && r.tau === val("tau"));
        const ideal = rows.filter((r) => r.psf === "0"), blur = rows.filter((r) => r.psf === "1");
        const observed = +data.water.find((r) => r.visit === val("epoch")).line_ratio;
        return report2(
          tr2("Что меняет яркость кольца?", "What changes the ring brightness?"),
          `
    <div class="phys-metrics">${metric(tr2("Измерено", "Measured"), num2(observed))}${metric(tr2("У ядра · с размытием", "Direct release · blurred"), num2(+blur[0].ratio))}</div>
    <p>${tr2("Сравните яркость в кольце 1–1,5″ и круге радиусом 0,5″. Увеличьте оптическую толщину τ и проверьте, может ли насыщение линий имитировать отложенный выход воды. L — длина высвобождения воды.", "Compare a 1–1.5″ ring with a disc of radius 0.5″. Increase optical depth τ to test whether saturation can mimic delayed water release. L is the release length.")}</p>
    ${table(
            tr2("Кольцо / центр", "Ring / centre"),
            ["L · km", tr2("Без размытия", "Ideal"), tr2("С размытием", "Blurred"), tr2("Отклонение", "Difference")],
            ideal.map((r, i) => [r.length_km, num2(+r.ratio), num2(+blur[i].ratio), num2(+blur[i].ratio - observed)])
          )}`,
          rows.map((r) => ({ ...r, observed: String(observed) })),
          ["transfer"],
          '<a href="#read/atlas">3I / ATLAS →</a>'
        );
      }
      if (study === "masks") {
        const rows = data.weights.filter((r) => r.degree === val("order"));
        const label = { archive: tr2("Архив", "Archive"), cut: tr2("Вырезание", "Cut"), instrument: tr2("Только прибор", "Instrument only") };
        return report2(
          tr2("D/H метана и границы спектра", "Methane D/H and the spectral window"),
          `
    <p>${tr2("Линии фиксированы по данным авторов. В полной выборке 98 каналов CH₄ и 110 CH₃D. В общей части остаётся по 98. Вырезание убирает каналы с пониженными весами. В последнем варианте на тех же оставшихся каналах берём только приборный шум.", "We hold the line shapes fixed. Full windows include 98 CH₄ and 110 CH₃D channels. The overlap contains 98 each. Cutting removes downweighted channels. Instrument-only weights use the same remaining channels.")}</p>
    ${table(
            tr2("Подгонка при одной температуре", "Fixed-temperature fits"),
            [tr2("Окно", "Window"), tr2("Веса", "Weights"), "CH₄", "CH₃D", "D/H (%)", "Δ v3 · " + tr2("п.п.", "pp")],
            rows.map((r) => [r.grid === "shared" ? tr2("Общее", "Shared") : tr2("Полное", "Full"), label[r.weights], r.n4, r.n3d, num2(+r.dh_pct), num2(+r.delta_v3_pp)])
          )}
    <p>${tr2("Шкала задана по журнальной таблице. Различия показывают чувствительность расчёта. Для объяснения сдвига относительно v3 нужны исходные настройки той редакции.", "The journal rates set the scale. These differences test sensitivity. Explaining the shift from v3 requires its original fit settings.")}</p>`,
          rows,
          ["weights", "channels"],
          '<a href="#claim/methane-journal">CH₄ · C86 →</a>'
        );
      }
      if (study === "grains") {
        const rows = data.mixtures.filter((r) => r.void === val("void") && r.median_um === val("median"));
        return report2(
          tr2("Какая смесь воспроизводит знак поляризации?", "Which mixture recovers the sign of polarisation?"),
          `
    <p>${tr2("Меняйте пористость и медианный радиус мелкой пыли. В строках меняется её доля в площади. Минимум суммы квадратов остатков выбирали без данных 106 ГГц и 18,06°. Даже наилучший результат плохо описывает оптическую серию.", "Change the porosity and median radius of the fine grains. Rows vary their area fraction. We withheld 106 GHz and 18.06° when ranking fits. Even the lowest score gives a poor optical fit.")}</p>
    <div class="phys-metrics">${metric("V · " + num2(18.06) + "°", num2(-1.05) + " ± " + num2(0.15) + "%") + metric("R · " + num2(18.06) + "°", num2(-0.82) + " ± " + num2(0.13) + "%") + metric("106 GHz", "8 ± 6 μJy")}</div>
    ${table(
            tr2("Прогноз для контрольных точек", "Held-out predictions"),
            [tr2("Доля", "Area"), "106 GHz · μJy", "V (%)", "R (%)", "Σχ²"],
            rows.map((r) => [num2(100 * +r.fraction) + "%", num2(+r.flux106, 2), num2(+r.PV18_06, 2), num2(+r.PR18_06, 2), num2(+r.score, 0)])
          )}`,
          rows,
          ["mixtures"],
          '<a href="#read/borisov">2I / Borisov →</a>'
        );
      }
      if (study === "ring") {
        const rows = data.ring.filter((r) => r.order === val("polynomial") && r.dx + "," + r.dy === val("offset"));
        const maps2 = rows.map((r) => {
          const cells = [];
          let n2 = 0;
          for (let y = 17; y >= -17; y--) for (let x = -17; x <= 17; x++) {
            const r2 = x * x + y * y;
            if (r2 < 16 ** 2 || r2 >= 18 ** 2) continue;
            const filled = r.mask[n2++] === "1";
            cells.push(`<rect x="${(17 + x) * 4}" y="${(17 - y) * 4}" width="3.7" height="3.7" fill="${filled ? "var(--mint)" : "none"}" stroke="${filled ? "none" : "var(--dim)"}" stroke-width=".65"/>`);
          }
          const title2 = tr2("Визит ", "Visit ") + r.visit + " · " + r.paired + "/" + r.total;
          return `<figure><svg role="img" aria-label="${title2}" viewBox="-2 -2 144 144">${cells.join("")}
     <text x="70" y="75" text-anchor="middle">${num2(100 * +r.paired / +r.total, 1)}%</text></svg><figcaption>${title2}</figcaption></figure>`;
        });
        return report2(
          tr2("Какая часть кольца доступна в двух обработках?", "How much of the annulus survives both reductions?"),
          `
    <p>${tr2("20 кадров NRS2, по четыре на визит. В кольце 1,6–1,8″ оставляем ячейки с общими каналами в обеих полосах. Закрашенные квадраты вошли в расчёт, пустые обозначают пропуски. На схеме север вверху, восток слева. Меняйте центр на один пиксель и сравнивайте результаты.", "Four NRS2 exposures per visit, 20 total. Filled squares in the 1.6–1.8″ annulus have enough shared channels in both bands. Outlines mark gaps. North is up and east is left. Shift the aperture by one pixel to test sensitivity.")}</p>
    <div class="cmp-rings">${maps2.join("")}</div>
    ${table(
            tr2("Изменение при возврате к калибровке статьи", "Change on returning to the paper’s calibration"),
            [tr2("Визит", "Visit"), tr2("Общие", "Paired"), "Δ CO₂ (%)", "Δ H₂O (%)", tr2("Δ отношения (%)", "Δ ratio (%)")],
            rows.map((r) => [r.visit, r.paired + "/" + r.total, num2(+r.change_c_pct, 2), num2(+r.change_w_pct, 2), num2(+r.ratio_change_pct, 2)])
          )}
    <p>${tr2("Δ сравнивает среднюю амплитуду спектрального шаблона в обработке 1.20.2 с архивной 3.0.0. Последняя колонка показывает изменение отношения двух средних. Шаблоны фиксированы. Для перехода к расходу газа нужны температура, оптическая толщина и модель возбуждения молекул.", "Δ compares mean template amplitudes from pipeline 1.20.2 with archive 3.0.0. The last column compares the ratios of the two means. The templates stay fixed. Production rates require temperature, opacity and molecular excitation modelling.")}</p>`,
          rows,
          ["ring", "pixels", "cube_centers", "detector", "dark"],
          '<a href="#read/comparison">NIRSpec · C03 →</a>'
        );
      }
      if (study === "clock") {
        const rows = data.clocks;
        return report2(
          tr2("Начало визита и первый кадр", "Visit start and first science exposure"),
          `
    <p>${tr2("Все пять времён из таблицы 2 совпадают с часом и минутой VSTSTART. Научные кадры начались позже. В визитах 72–74 детектор NRS2 начал запись на 64 мс позже NRS1. Разница часов не объясняет расхождение CO₂/H₂O между текстом и таблицей 1.", "All five times in Table 2 match the hour and minute of VSTSTART. Science exposures started later. In visits 72–74 NRS2 started 64 ms after NRS1. This timing difference cannot resolve the CO₂/H₂O discrepancy between the text and Table 1.")}</p>
    ${table(
            "NIRSpec · 2025-12-23 · UTC",
            [tr2("Визит", "Visit"), "C03", "VSTSTART", "DATE-BEG", "Δ · min"],
            rows.map((r) => [r.visit, r.table_utc, r.visit_utc, r.science_utc, num2(+r.lag_s / 60, 2)])
          )}`,
          rows,
          ["clocks", "detector", "dark"],
          '<a href="#claim/dec-ratio">CO₂/H₂O · C03 →</a>'
        );
      }
      if (study === "carbon") {
        const gas = val("carrier");
        const rows = data.carbon.filter((r) => r.carrier === gas);
        const low = Math.min(...rows.map((r) => +r.ratio - Number(r.stat_sigma)));
        const high = Math.max(...rows.map((r) => +r.ratio + Number(r.stat_sigma)));
        const range = rows.map((r) => +r.ratio);
        return report2(
          "¹²C/¹³C · " + species(gas),
          `<div class="phys-metrics">${metric(tr2("Отдельные оценки", "Central estimates"), Math.min(...range) + " – " + Math.max(...range))}
    ${metric(tr2("С учётом ±1σ", "Including ±1σ"), low + " – " + high)}</div>
    <p>${tr2("Порядки 1–5 описывают спектральный фон. В каждой строке показана статистическая погрешность. Для общего диапазона берём минимум R − σ и максимум R + σ. Вероятность попадания в этот диапазон не задана.", "Orders 1–5 describe the spectral baseline. Each row has a statistical uncertainty. The envelope uses the smallest R − σ and largest R + σ. No coverage probability is assigned.")}</p>
    <p>${gas === "CO2" ? tr2("В варианте omit-P исключена полоса 4,380–4,445 мкм.", "The omit-P variant masks 4.380–4.445 μm.") : tr2("В варианте high-J исключены плохо описанные линии CO с высокими J.", "The high-J mask excludes poorly modelled high-J CO lines.")}</p>
    ${table("JWST/NIRSpec · 2025-12-23", [tr2("Маска", "Mask"), tr2("Порядок", "Order"), "R ± σ", "χ²ᵣ"], rows.map((r) => [r.mask, r.order, r.ratio + " ± " + r.stat_sigma, num2(+r.reduced_chi2)]))}`,
          rows,
          ["carbon"],
          '<a href="https://arxiv.org/pdf/2603.06911v1#page=24">C104 · 24 ↗</a>'
        );
      }
      if (study === "methane") {
        const rows = data.methane.filter((r) => r.order === val("degree"));
        return report2(
          "D/H · CH₄",
          table(
            "Q · 10²⁵ s⁻¹",
            [tr2("Редакция", "Edition"), "Q(CH₄)", "Q(CH₃D)", "D/H (%)", "25 Q₃ᴅ/Q₄ (%)"],
            rows.map((r) => [r.version, r.ch4_1e25 + " ± " + r.ch4_error, r.ch3d_1e25 + " ± " + r.ch3d_error, r.dh_pct + " ± " + r.dh_error, num2(25 * +r.ch3d_1e25 / +r.ch4_1e25)])
          ) + `<p>${tr2("Последний столбец рассчитан по округлённым темпам выделения. У метана четыре позиции для замещения водорода. Все редакции используют одну серию. Для проверки аннотации выберите порядок 2.", "The final column uses rounded production rates. Methane has four hydrogen sites. All editions use one series. Choose order 2 to check the abstract.")}</p>`,
          rows,
          ["methane", "zenodo"],
          `<a href="#claim/methane-journal">${tr2("Приложение журнала", "Journal supplement")} →</a>`
        );
      }
      if (study === "co") {
        const key = val("co-source"), rows = data.co;
        const a = rows.map((r) => +r.author_mJy), b = rows.map((r) => +r[key]);
        const avg = (v) => v.reduce((x, y) => x + y, 0) / v.length;
        const ac = avg(a), bc = avg(b);
        const rho = avg(a.map((x, i) => (x - ac) * (b[i] - bc))) / Math.sqrt(avg(a.map((x) => (x - ac) ** 2)) * avg(b.map((x) => (x - bc) ** 2)));
        const names2 = ["Zenodo", key === "median_mJy" ? tr2("Медиана", "Median") : key];
        const series = [a, b].map((values, i) => ({ label: names2[i], points: values.map((y, j) => [+rows[j].wavelength_um, y]) }));
        const top = Math.ceil(Math.max(...a, ...b) / 5) * 5;
        return report2(
          "NIRSpec · CO · 2025-12-23",
          legend(names2) + plot("Fν · mJy", "λ · μm", [4.55, 4.6, 4.65, 4.7, 4.75, 4.8], [0, top / 2, top], series) + `<div class="phys-metrics">${metric(tr2("Каналы", "Channels"), String(a.length))}${metric(tr2("Корреляция Пирсона", "Pearson correlation"), num2(rho, 6))}</div>
    <p>${tr2("Одна серия, две обработки в круге радиусом 0,75″. Сходство формы спектра не определяет абсолютную калибровку или отношение CO₂/H₂O в другом кольце.", "Two reductions of the same data within a 0.75″ radius. A similar spectral shape cannot establish absolute calibration or CO₂/H₂O in a different annulus.")}</p>`,
          rows,
          ["co", "annulus", "log", "products"],
          '<a href="https://doi.org/10.5281/zenodo.23246274">Zenodo ↗</a><a href="#claim/dec-ratio">C03 →</a>'
        );
      }
      if (study === "water") {
        const rows = data.water.filter((r) => r.visit === val("visit")), m = rows.find((r) => r.length_km === val("length"));
        return report2(
          tr2("Внешнее кольцо и центр", "Outer ring and centre"),
          `<div class="phys-metrics">
    ${metric(tr2("Линии воды", "Water lines"), num2(+m.line_ratio))}${metric(tr2("Континуум", "Continuum"), num2(+m.continuum_ratio))}
    ${metric(tr2("Модель · кольцо / центр", "Model · ring / centre"), num2(+m.model_outer))}${metric(tr2("Средняя задержка H, сут", "Mean H delay, days"), num2(+m.mean_days, 2))}</div>
    <p>${tr2("Сопоставлены средние яркости кольца 1–1,5″ и диска r < 0,5″. Длина L задаёт расстояние до высвобождения воды. Модель игнорирует оптическую толщину и размытие телескопом. Две даты охватывают разные линии.", "Mean brightness at 1–1.5″ is divided by the mean inside 0.5″. L sets the release scale. This model omits optical depth and telescope blur. The dates cover different lines.")}</p>
    ${table(tr2("Модельный отклик водорода", "Model hydrogen response"), ["L · km", tr2("Кольцо / центр", "Ring / centre"), tr2("За 3 дня", "Within 3 days"), tr2("За 10 дней", "Within 10 days")], rows.map((r) => [r.length_km, num2(+r.model_outer), num2(100 * +r.within3, 1) + "%", num2(100 * +r.within10, 1) + "%"]))}
    <p>${tr2("Задержка относится к отклику водорода в модели. Опубликованные темпы SWAN уже восстановлены с учётом времени. Для 27 декабря здесь нет измерения SWAN.", "The delay applies to model hydrogen emission. Published SWAN rates already include a time-dependent inversion. No 27 December SWAN measurement is used here.")}</p>`,
          rows,
          ["miri", "water"],
          '<a href="#claim/miri-water1">C106 →</a><a href="#claim/swan-15">C89 →</a>'
        );
      }
      const mm = data.emission.filter((r) => r.mode_um === val("radius") && r.k === val("k"));
      const opt = data.reflection.filter((r) => r.k === val("k"));
      return report2(
        tr2("Одна модель для двух приборов", "One model for two instruments"),
        table(
          "ALMA · μJy",
          ["GHz", tr2("Поток ± шум", "Flux ± noise"), tr2("Модель", "Model"), "Δ / RMS"],
          mm.map((r) => [r.GHz, r.measured_uJy + " ± " + r.rms_uJy, num2(+r.predicted_uJy, 2), num2(+r.residual_rms, 2)])
        ) + `<p>${tr2("Точка 106 ГГц с низким отношением сигнала к шуму исключена из подгонки. Изменение размера влияет на тепловое излучение. В приближении внешнего отражения поляризация зависит только от угла и показателя преломления.", "The low-significance 106 GHz point was withheld. Size changes thermal emission. With external reflection alone, polarisation depends only on angle and refractive index.")}</p>
   ${table("VLT/FORS2 · %", ["UT", "α (°)", tr2("Фильтр", "Band"), "Pᵣ", tr2("Модель", "Model")], opt.map((r) => [r.date, r.angle, r.band, r.measured_pct + " ± " + r.stat_pct, num2(+r.predicted_pct, 2)]))}
   <p>${tr2("При 18,06° знак расходится во всех вариантах. Крупные зёрна могут присутствовать, но простого отражения от гладкой поверхности недостаточно.", "Every variant misses the sign at 18.06°. Large grains remain possible, but smooth-surface reflection alone is insufficient.")}</p>`,
        [...mm, ...opt],
        ["emission", "reflection", "alma"],
        '<a href="#read/borisov">2I / Borisov →</a>'
      );
    }
    function panel() {
      const controls2 = {
        orbits: flybyFields,
        chemistry: search2,
        dust: () => select("weight", tr2("Взвешивание по", "Weight by"), [["count", tr2("Числу частиц", "Particle count")], ["area", tr2("Площади", "Area")]]),
        audit: auditFields,
        reduction: auditFields,
        retrieval: auditFields,
        calibration: auditFields,
        repeat: auditFields,
        validation: auditFields,
        systematics: auditFields,
        profiles: () => slider("sector", tr2("Центр сектора", "Sector centre"), 0, 23, 8),
        questions: () => ""
      };
      return `<div class="phys cmp" data-view="${mode}"><div class="heading"><small>1I / 2I / 3I</small><h1>${tr2("Сравнительный атлас", "Comparison atlas")}</h1></div>
   <div class="phys-tabs">${Object.entries(tabs).map(([key, name]) => `<a href="#compare/${key}" ${mode === key ? 'aria-current="page"' : ""}>${name}</a>`).join("")}</div>
   ${mode === "chemistry" ? `<p>${tr2("12C/13C — диапазон по моделям фона или отдельная подгонка. Q — молекул в секунду, ratio — отношение темпов, D/H — атомное отношение, Pr — поляризация, flux — плотность потока. Чтобы увидеть прежние редакции и другие обработки, выберите «Все версии».", "12C/13C shows a baseline envelope or an individual fit. Q is molecules per second, ratio compares rates, D/H is atomic, Pr is polarisation and flux is flux density. Select “All versions” for previous editions and alternative reductions.")}</p>` : ""}
   <form id="cmp-fields">${controls2[mode]()}</form><div role="status" id="cmp-status"></div><div id="cmp-result"></div>
   ${analysisMode ? '<p class="cmp-scroll-note">' + tr2("В таблице можно перемещаться клавишами со стрелками после перехода к ней с помощью Tab.", "Press Tab to focus the table, then use the arrow keys to scroll.") + "</p>" : ""}
   <div class="phys-links"><a href="#read/comparison">${tr2("Читать главу", "Read chapter")} →</a>
    ${analysisMode ? "" : `<a href="${repo}">${tr2("Методика и данные", "Methods and data")} ↗</a>`}</div></div>`;
    }
    function probe() {
      const readPixel = () => {
        const x = +val("x"), y = +val("y");
        const pixel = data.spaxels.find((p) => +p.x === x && +p.y === y);
        elem("marker").setAttribute("transform", `translate(${140 + x * 8} ${140 - y * 8})`);
        elem("pixel").textContent = `x = ${x}, y = ${y} · ` + (pixel ? `T = ${num2(+pixel.T_K, 2)} K · OPR = ${num2(+pixel.opr)} · N = ${num2(+pixel.N18)} × 10¹⁸ m⁻² · χ²ν = ${num2(+pixel.chi2_red, 2)}` + (+pixel.boundary ? tr2(" · граница", " · boundary") : "") : tr2("нет данных", "no data"));
      };
      elem("x").oninput = elem("y").oninput = readPixel;
      elem("result").onclick = (e) => {
        if (!(e.target instanceof SVGRectElement) || !e.target.dataset.x) return;
        elem("x").value = e.target.dataset.x;
        elem("y").value = e.target.dataset.y;
        readPixel();
      };
      readPixel();
    }
    function controls() {
      const form = elem("fields");
      function update() {
        if (mode === "chemistry") {
          observations2();
          return;
        }
        elem("result").innerHTML = mode === "orbits" ? flyby() : mode === "dust" ? dust() : mode === "profiles" ? profiles() : mode === "audit" || analysisMode ? audit() : questions.map(([o, title2, desc, route2]) => `<section><h2>${o} · ${title2}</h2><p>${desc}</p><a href="#${route2}">${tr2("Подробнее", "Read more")} · ${o} →</a></section>`).join("");
        if (mode === "retrieval" && val("study") === "temperature") probe();
        else elem("result").onclick = null;
      }
      form.oninput = (e) => {
        if (e.target === elem("study")) {
          configureStudy();
          if (mode === "systematics" || mode === "validation") {
            const route2 = "compare/" + mode + "/" + val("study");
            history.replaceState(null, "", "#" + route2);
            const main2 = document.querySelector("main");
            if (main2) main2.dataset.route = route2;
          }
        }
        if ((e.target === elem("version") && val("version") || e.target === elem("error_basis") && val("error_basis") === "statistical") && val("role") === "primary") elem("role").value = "";
        update();
      };
      if ((mode === "systematics" || mode === "validation") && requestedStudy && Object.hasOwn(menu, requestedStudy)) elem("study").value = requestedStudy;
      if (mode === "audit" || analysisMode) configureStudy();
      form.onsubmit = (e) => e.preventDefault();
      form.onreset = () => queueMicrotask(update);
      update();
    }
    return { panel, controls };
  }

  // src/physics.ts
  var tables = collection.physics;
  var modes = ["gas", "ice", "spin", "orbit"];
  var repo2 = "https://github.com/bormaxi8080/ouamuamua/blob/main/";
  var field = (key) => document.getElementById("phys-" + key);
  var value = (key) => field(key).value;
  var n = (key) => Number(value(key));
  var num = (v) => Number(v.toPrecision(9));
  var exportLink = (name, data2, label) => `<a download="${name}.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ version: archive.version, experiment: name, data: data2 }, null, 2))}">${label} ↓</a>`;
  function physics(id, lang2) {
    const tr2 = (ru, en) => lang2 === "ru" ? ru : en;
    const key = modes.includes(id) ? id : "gas";
    const fmt = (v, d = 2) => Number(v).toLocaleString(lang2, { maximumFractionDigits: d, useGrouping: false });
    const sci = (v) => {
      if (!v) return "0";
      const [m, e] = v.toExponential(2).split("e");
      return `${fmt(m)} × 10<sup>${Number(e)}</sup>`;
    };
    const names2 = [tr2("Отдача газа", "Gas recoil"), tr2("Водород во льду", "Hydrogen in ice"), tr2("Блеск и вращение", "Light and spin"), tr2("Орбита", "Orbit")];
    const select = (id2, label, choices) => `<label>${label}<select id="phys-${id2}">${choices.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>`;
    const range = (id2, label, min, max, step, initial) => `<label>${label} <b id="val-${id2}">${fmt(initial)}</b><input id="phys-${id2}" type="range" min="${min}" max="${max}" step="${step}" value="${initial}"></label>`;
    const metric = (a, b) => `<div><span>${a}</span><strong>${b}</strong></div>`;
    const table = (caption, heads, rows) => `<div class="scroll" role="region" tabindex="0" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const kg = tr2("кг", "kg"), meter = tr2("м", "m"), speed = meter + "/" + tr2("с", "s"), forceUnit = tr2("Н", "N");
    const methods = tr2("Методика и ограничения", "Method and limitations");
    const download = tr2("Скачать расчёт", "Download result") + " · JSON";
    const gas = {
      title: tr2("Хватит ли газа для ускорения?", "Can the gas supply the acceleration?"),
      fields: () => select("species", tr2("Ориентир Spitzer", "Spitzer benchmark"), [["H18", "CO · H18 (2021)"], ["O06", "CO · O06 (2018)"], ["CO2", "CO₂ · O06 (2018)"]]) + range("D", tr2("Диаметр", "Diameter") + ", " + meter, 10, 250, 1, 100) + range("rho", tr2("Плотность", "Density") + ", " + kg + "/" + meter + "³", 50, 2e3, 50, 500) + range("speed", tr2("Скорость газа", "Gas speed") + ", " + speed, 100, 1500, 25, 500) + range("f", tr2("Направленность", "Directed fraction") + " f", 0.05, 1, 0.05, 1) + range("arm", tr2("Плечо силы, % радиуса", "Lever arm, % of radius"), -10, 10, 0.5, 1) + `<label class="phys-toggle"><input id="phys-residence" type="checkbox"> ${tr2("Пересчитать предел по времени в апертуре", "Scale limit by residence time")}</label>`,
      result: () => {
        const D = n("D"), rho = n("rho"), v = n("speed"), f = n("f"), arm = n("arm") / 100, scaled = field("residence").checked;
        const source = value("species"), mass = Math.PI * D ** 3 * rho / 6, force = mass * 492e-8 / 4;
        const reference = source === "H18" ? 9e23 : source === "CO2" ? 9e22 : 9e21;
        const limit = reference * (scaled ? v / 500 : 1), q = force / (v * f * (source === "CO2" ? 44 : 28) * 166054e-32);
        const ratio = q / limit, torque = force * arm * D / 2, dcrit = D / Math.cbrt(ratio);
        const amount = fmt(ratio, ratio < 0.01 ? 7 : Math.abs(ratio - 1) < 0.01 ? 6 : 3);
        const state2 = ratio > 1 ? tr2("Требуемый расход превышает предел", "Required production exceeds the limit") : tr2("Совместимо только с проверкой импульса", "Passes the momentum test only");
        const data2 = {
          source,
          diameter_m: D,
          rho_kg_m3: rho,
          speed_m_s: v,
          direction: f,
          arm_R: arm,
          residence: scaled,
          distance_au: 2,
          reference_speed_m_s: 500,
          force_N: num(force),
          required_per_s: num(q),
          limit_per_s: num(limit),
          ratio: num(ratio),
          critical_D_m: num(dcrit),
          torque_Nm: num(torque),
          delta_L_day_Nms: num(torque * 86400)
        };
        return `<div class="phys-ratio" data-ok="${ratio <= 1}"><strong id="phys-ratio">${amount} ×</strong><p>${state2}</p></div>
    <div class="phys-scale"><i style="left:${Math.min(100, Math.max(0, 50 + 10 * Math.log10(ratio)))}%"></i></div>
    <div class="phys-key"><span>≤ 10⁻⁵</span><span>1</span><span>≥ 10⁵</span></div>
    <div class="phys-metrics">
    ${metric(tr2("Тяга", "Thrust") + ", " + forceUnit, fmt(force, 3))}
    ${metric(tr2("Критический диаметр", "Critical diameter") + ", " + meter, fmt(dcrit))}
    ${metric(tr2("Нужно, молекул/с", "Required, molecules/s"), sci(q))}
    ${metric(tr2("Предел, молекул/с", "Limit, molecules/s"), sci(limit))}
    ${metric(tr2("Момент, Н·м", "Torque, N·m"), fmt(torque, 4))}
    ${metric(tr2("ΔL за сутки, Н·м·с", "Daily ΔL, N·m·s"), sci(torque * 86400))}</div>
    <p>${tr2("Логарифмическая шкала показывает отношение Q к пределу. Единица — граница. При 2 а.е. используем закон A₁/r². Постоянный знак момента принят на одни сутки.", "The logarithmic scale shows required Q divided by the limit. Equality is 1. We use A₁/r² at 2 au and a constant torque sign for one day.")}</p>
    ${exportLink("gas", data2, download)}`;
      },
      note: tr2("При учёте времени в апертуре предел Q растёт пропорционально скорости. 500 м/с — выбранная точка нормировки. Оба предела CO опираются на один сигнал Spitzer. Энергия, геометрия струи и блеск здесь не проверяются.", "Residence scaling makes the limit proportional to speed. We choose 500 m/s as the reference. Both CO estimates share one Spitzer observation. Jet geometry, energy and brightness remain untested."),
      links: ["#claim/co-revised", "#read/models/01"],
      files: ["aperture", "recoil"]
    };
    const ice = {
      title: tr2("Когда прогревается лёд?", "When does the ice warm up?"),
      fields: () => select("k", tr2("Теплопроводность, Вт/(м·K)", "Conductivity, W/(m·K)"), [["0.1", fmt(0.1)], ["0.01", fmt(0.01)]]) + select("phase", tr2("Состояние облучённого льда", "Irradiated ice"), [["amorphous", tr2("Аморфный", "Amorphous")], ["crystalline", tr2("Кристаллический", "Crystalline")]]) + select("initial", tr2("Исходный H₂ / H₂O", "Initial H₂ / H₂O"), [["0", "0"], ["0.01", "1%"]]) + select("formed", tr2("Образовано H₂ / H₂O", "Produced H₂ / H₂O"), [["0.1", "10%"], ["0.01", "1%"]]) + select("retained", tr2("Удержано", "Retained"), [["1", "100%"], ["0.1", "10%"]]) + select("escape", tr2("Выходит на поверхность", "Escapes"), [["1", "100%"], ["0.25", "25%"]]) + select("depth", tr2("Глубина, м", "Depth, m"), [["T1_K", "1"], ["T05_K", fmt(0.5)], ["T2_K", "2"], ["T4_K", "4"], ["surface_K", "0"]]),
      result: () => {
        const row2 = tables.inventory.find((r) => ["k", "phase", "initial", "formed", "retained", "escape"].every((k) => r[k] === value(k)));
        const peaks = row2.phase === "amorphous" ? [25, 80, 110] : [25, 110];
        const depth = value("depth"), profile = tables.heating.filter((r) => r.k === row2.k), curve = profile.map((r) => +r[depth]);
        const max = Math.ceil(Math.max(120, ...curve) / 50) * 50;
        const y = (t) => 178 - 152 * t / max;
        const points = curve.map((v, i) => `${(45 + i * 373 / 616).toFixed(1)},${y(v).toFixed(2)}`).join(" ");
        return `<div class="phys-metrics">${metric(tr2("Выход при равных долях", "Equal weights") + ", " + kg, fmt(row2.equal_kg, 0))}${metric(tr2("Нужно за 80 суток", "Needed for 80 days") + ", " + kg, fmt(row2.need_kg, 0))}</div>
   <p>${tr2("При других долях пиков", "Range across peak weights")} · ${fmt(row2.min_kg)} – ${fmt(row2.max_kg)} ${kg}</p>
   <h3>${tr2("Лаборатория H05 · области выхода H₂", "H05 laboratory release regions")}</h3>
   <svg class="phys-plot" viewBox="0 0 436 66" role="img" aria-label="${peaks.join(", ")} K">
    <path d="M45 36H418" stroke="var(--dim)"/>
    ${peaks.map((t) => `<circle cx="${45 + 373 * t / 140}" cy="36" r="5" fill="var(--gold)"/><text x="${45 + 373 * t / 140}" y="21" text-anchor="middle">≈ ${t} K</text>`).join("")}
    <text x="45" y="59">0 K</text><text x="418" y="59" text-anchor="end">140 K</text>
   </svg>
   <h3>${tr2("Расчёт для 1I · температура, K", "Simulated 1I temperature, K")}</h3>
   <svg class="phys-plot" viewBox="0 0 436 212" role="img" aria-label="${tr2("Температура от августа до января", "Temperature from August to January")}">
    <rect x="224.2" y="26" width="193.8" height="152" fill="var(--mint)" opacity=".08"/>
    ${[0, max / 2, max].map((t) => `<path d="M45 ${y(t)}h373" stroke="var(--rule)"/><text x="37" y="${y(t) + 5}" text-anchor="end">${t}</text>`).join("")}
    <polyline points="${points}" fill="none" stroke="var(--mint)" stroke-width="2.7"/>
    <text x="45" y="202">01.08</text><text x="224" y="202" text-anchor="middle">14.10</text><text x="418" y="202" text-anchor="end">02.01</text>
   </svg>
   <div class="phys-key"><span>${tr2("Минимум", "Minimum")} ${fmt(Math.min(...curve))} K</span><span>${tr2("Максимум", "Maximum")} ${fmt(Math.max(...curve))} K</span></div>
   ${table(tr2("Лаборатория H05 и глубина первого прогрева 1I", "H05 markers and simulated first-crossing depth"), ["H05 · K", "14.10 · " + meter, "02.01 · " + meter], peaks.map((t) => [`≈ ${t}`, ...[296, 616].map((i) => fmt(profile[i]["front" + t + "_m"], 3))]))}
   <p>${tr2("Фон выделяет 80 суток с 14 октября 2017 года. Запас считаем по всем слоям. Выбор глубины меняет только график температуры.", "Shading marks 80 days from 14 October 2017. The inventory spans all layers. Depth changes only the temperature plot.")}</p>
   ${exportLink("ice", { ...row2, markers_K: peaks, depth, series: profile.map((r) => [r.time_tdb, +r[depth]]) }, download)}`;
      },
      note: tr2("Сфера 100 м, половина массы в воде. Для H₂ приняты 1000 м/с и f = 0,5. H05 даёт области выхода при лабораторном нагреве. Доли пиков неизвестны. В модели нет охлаждения при истечении и задержки переноса.", "100 m sphere, half water by mass. H₂ speed is 1000 m/s and f = 0.5. H05 gives laboratory release temperatures. Peak weights are unknown. The model omits gas cooling and transport delays."),
      links: ["#paper/H05", "#read/models/05"],
      files: ["heating", "inventory", "resolution"]
    };
    const laws = { sphere: tr2("Сфера", "Sphere"), Lambert: tr2("Ламберт", "Lambert"), LS: tr2("Ломмель — Зелигер", "Lommel–Seeliger") };
    const spin = {
      title: tr2("Какой блеск предсказывает модель?", "How bright will it be?"),
      fields: () => select("instrument", tr2("Инструмент и полоса", "Instrument and band"), [["HST", "Hubble · V"], ["CFHT", "CFHT · w"]]) + select("law", tr2("Модель отражения", "Scattering model"), ["LS", "Lambert", "sphere"].map((k) => [k, laws[k]])),
      result: () => {
        const instrument = value("instrument"), law = value("law");
        const scores = tables.skill.filter((r) => r.instrument === instrument);
        const score = scores.find((r) => r.law === law);
        const test = tables.predictions.filter((r) => r.instrument === instrument && r.split === "test");
        const rows = test.filter((r) => r.law === law);
        const base2 = test.filter((r) => r.law === "sphere");
        const start = +rows[0].mjd_utc, span = +rows[rows.length - 1].mjd_utc - start;
        const x = (r) => 60 + 344 * (+r.mjd_utc - start) / span;
        const y = (mag) => 29 + 103 * (mag - 24.6);
        const line = (arr) => arr.map((r) => `${x(r)},${y(+r.prediction)}`).join(" ");
        const date = (instrument === "HST" ? "22" : "23") + ".11.2017";
        return `<div class="phys-metrics">${metric("RMSE · mag", fmt(score.rmse_mag, 3))}${metric(tr2("Сфера · mag", "Sphere · mag"), fmt(scores[0].rmse_mag, 3))}</div>
   <p>${date} · ${score.train} ${tr2("точек для подбора", "training points")} · ${score.test} ${tr2("для проверки", "held out")}</p>
   <svg class="phys-plot" viewBox="0 0 436 230" role="img" aria-label="${tr2("Блеск на второй дате, ярче вверху", "Second date, brighter at the top")}">
    ${[24.6, 25, 25.4, 25.8, 26.2].map((t) => `<path d="M50 ${y(t)}h371" stroke="var(--rule)"/><text x="43" y="${y(t) + 5}" text-anchor="end">${fmt(t)}</text>`).join("")}
    ${law === "sphere" ? "" : `<polyline points="${line(base2)}" fill="none" stroke="var(--dim)" stroke-dasharray="6 5" stroke-width="2"/>`}
    <polyline points="${line(rows)}" fill="none" stroke="var(--mint)" stroke-width="2.5"/>
    ${rows.map((r) => `<path d="M${x(r)} ${y(+r.mag - Number(r.sigma))}v${+r.sigma * 206}" stroke="var(--gold)" stroke-width="2"/><circle cx="${x(r)}" cy="${y(+r.mag)}" r="4" fill="var(--gold)"/>`).join("")}
    <text x="60" y="16">mag</text><text x="60" y="225">0</text><text x="404" y="225" text-anchor="end">${fmt(span * 1440, 1)} ${tr2("мин", "min")}</text>
   </svg>
   <div class="phys-key"><span style="color:var(--gold)">● ${tr2("Данные", "Data")} ± σ</span><span style="color:var(--mint)">━ ${tr2("Прогноз", "Prediction")}</span>${law === "sphere" ? "" : `<span>┄ ${laws.sphere}</span>`}</div>
   ${table(tr2("Отложенные измерения, mag", "Held-out magnitudes"), ["MJD UTC", tr2("Данные", "Data"), "± σ", tr2("Прогноз", "Prediction"), "τz, " + forceUnit + "·" + meter], rows.map((r) => [r.mjd_utc, fmt(r.mag), fmt(r.sigma), fmt(r.prediction, 3), fmt(r.torque_z_Nm, 5)]))}
   <p>${tr2("Фазовый угол", "Phase angle")} ≈ ${fmt(rows[0].phase_deg, 1)}°. ${tr2("Выше на графике — ярче. Время отсчитывается от первой контрольной точки. Момент учитывает только поглощение света.", "Brighter is higher. Time starts at the first test point. Torque includes absorbed sunlight only.")}</p>
   ${exportLink("spin", { score, rows, baseline: base2 }, download)}`;
      },
      note: tr2("Период, фаза и нулевая точка подбираются на первой дате отдельно в каждой полосе. На второй дате у HST меньше ошибка Ломмеля — Зелигера, у CFHT лучше сфера. Эти данные не определяют форму 1I.", "Period, phase and offset use only the first date in each band. Lommel–Seeliger has the lowest HST error and the sphere wins for CFHT. The shape of 1I remains uncertain."),
      links: ["#paper/O13", "#read/spin"],
      files: ["belton", "predictions", "skill", "surface"]
    };
    const variants = { base: tr2("Исходная модель", "Original fit"), solar: tr2("+ поправки Солнца", "+ solar corrections"), night: tr2("+ общая ошибка ночи", "+ night covariance"), catalogue: tr2("+ смещения каталогов", "+ catalogue offsets") };
    const orbit = {
      title: tr2("Как точно предсказаны позиции Hubble?", "How accurate are the Hubble predictions?"),
      fields: () => select("variant", tr2("Накопленные поправки", "Cumulative corrections"), Object.entries(variants)),
      result: () => {
        const rows = tables.forecast.filter((r) => r.variant === value("variant"));
        const [g, a, , full] = rows;
        return `<div class="phys-metrics">${metric(tr2("Гравитация", "Gravity"), fmt(g.HST_rms_arcsec, 3) + "″") + metric(tr2("С ускорением", "With radial term"), fmt(a.HST_rms_arcsec, 3) + "″")}</div>
   <p>${tr2("RMS по 60 координатам Hubble. Все 30 позиций исключены из подбора.", "RMS over 60 Hubble coordinates. All 30 positions were withheld.")}</p>
   ${[g, a].map((r, i) => `<div class="phys-bar"><b style="width:${100 * Number(r.HST_rms_arcsec) / 3}%"></b><span>${i ? "A₁" : "A₁ = 0"}</span></div>`).join("")}
   <div class="phys-key"><span>0″</span><span>3″</span></div>
   ${table(tr2("Оценка A₁ при 1 а.е., мкм/с²", "Fitted A₁ at 1 au, μm/s²"), [tr2("Выборка", "Sample"), "N", "A₁", "σ"], [a, full].map((r, i) => [i ? tr2("С Hubble", "With Hubble") : tr2("Земля", "Ground"), r.n, fmt(r.A1, 3), fmt(r.sigma_A1, 3)]))}
   <p>${tr2("Подгонка по всем позициям даёт меньшую ошибку. Она уже использует контрольные данные.", "A fit including Hubble has smaller residuals because it already uses the test data.")}</p>
   ${exportLink("orbit", rows, download)}`;
      },
      note: tr2("179 наземных позиций образуют 49 групп по станции и местной ночи. Корреляция 0,30 и сдвиги каталогов с σ = 0,05″ — пробные допущения. Состав авторской выборки из 207 позиций пока не установлен.", "The 179 ground positions span 49 station-night groups. A correlation of 0.30 and catalogue offsets with σ = 0.05″ are sensitivity assumptions. The original 207-row selection remains unresolved."),
      links: ["#paper/O05", "#read/refit"],
      files: ["forecast", "forecast-rows", "catalogue"]
    };
    const scene = { ice, spin, orbit, gas }[key];
    const folder = key === "orbit" ? "fit" : "physics";
    function panel() {
      return `<div class="phys"><div class="heading"><small>1I / ${tr2("Физические модели", "Physical models")}</small><h1>${scene.title}</h1></div>
    <div class="phys-tabs">${modes.map((m, i) => `<a href="#physics/${m}" ${key === m ? 'aria-current="page"' : ""}>${names2[i]}</a>`).join("")}</div>
    <div class="phys-grid"><div><div id="phys-fields">${scene.fields()}</div>
    <p class="phys-note">${scene.note}</p></div><div id="phys-result" aria-live="polite"></div></div>
    <div class="phys-links"><a href="${scene.links[1]}">${tr2("Читать главу", "Read chapter")} ↗</a><a href="${scene.links[0]}">${tr2("Источник", "Source")} ↗</a>
    <a href="${repo2}data/${folder}/README.md">${methods} ↗</a>
    ${scene.files.map((file) => `<a download href="data/${folder}/${file}.csv">${file}.csv ↓</a>`).join("")}</div></div>`;
    }
    function controls() {
      const fields = document.getElementById("phys-fields");
      const update = () => {
        for (const input2 of fields.querySelectorAll("[type=range]")) {
          document.getElementById("val-" + input2.id.slice(5)).textContent = fmt(input2.value);
        }
        document.getElementById("phys-result").innerHTML = scene.result();
      };
      fields.addEventListener("input", update);
      update();
    }
    return { panel, controls };
  }

  // src/observations.ts
  var devices = [
    ["acam", "WHT · ACAM", "4,6,8", "6"],
    ["niri", "Gemini · NIRI", "5,7,9,12,15", "9"],
    ["gmos", "Gemini · GMOS", "6", "6"],
    ["hst", "Hubble · WFC3", "2,3,5", "3"]
  ];
  var iso = (mjd) => new Date(Math.round((mjd - 40587) * 864e5)).toISOString();
  var time = (mjd) => iso(mjd).slice(11, 19);
  var day = (mjd) => iso(mjd).slice(0, 10);
  var mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  var sec = (s) => s.split(":").reduce((a, b) => 60 * a + Number(b), 0);
  var labels = {
    measurement: ["Измерение", "Measurement"],
    weak: ["Ниже порога", "Below threshold"],
    empty: ["Нет регистрации в статье", "Not detected in paper"],
    position: ["Есть позиция", "Position matched"],
    absent: ["Нет позиции", "No position"]
  };
  var base = "data/observations/";
  var report = "https://github.com/bormaxi8080/ouamuamua/blob/main/data/observations/README.md";
  var input = collection.observations;
  function observations(id, lang2, esc) {
    const [key, instrument, radii, initial] = devices.find((d) => d[0] === id) || devices[0];
    const tr2 = (ru, en) => lang2 === "ru" ? ru : en;
    const label = (s) => tr2(...labels[s]);
    const fmt = (v, places = 2) => Number(v).toLocaleString(lang2, { maximumFractionDigits: places, useGrouping: false });
    const options = (values, selected2 = "") => values.map((v) => `<option value="${esc(v)}" ${selected2 === v ? "selected" : ""}>${esc(v)}</option>`).join("");
    const heading = tr2("Шкала наблюдений", "Observation timeline");
    const data2 = input[key];
    const published = input.bannister.filter((r) => r.instrument === { acam: "ACAM", niri: "NIRI", gmos: "GMOS-N" }[key]);
    const sizes = key === "hst" ? 45 : key === "gmos" ? 6 : key === "niri" ? 3 : 7;
    const descriptions = {
      acam: tr2("Семь серий и пять опубликованных точек. Полосы показывают сигнал в единицах шума фона. Звёздная величина показана при сигнале выше 3σ.", "Seven runs and five published points. Bars show signal in units of sky noise. Magnitudes require a signal above 3σ."),
      niri: tr2("Три суммы в J. Полосы показывают сигнал после вычитания фона. Сравните 9 и 15 пикселей.", "Three J stacks. Bars show the sky-subtracted signal. Compare 9 and 15 pixels."),
      gmos: tr2("Шесть экспозиций со слежением. Полосы показывают число электронов в апертуре. Зелёный и красный фильтры сравнивайте отдельно.", "Six tracked exposures. Bars show electrons in the aperture. Compare green and red filters separately."),
      hst: tr2("45 экспозиций, 30 астрометрических позиций. Полосы показывают разброс фоновых сумм в электронах. Поток цели не определён.", "45 exposures, 30 astrometric positions. Bars show sky scatter in electrons. Target flux is undetermined.")
    };
    const links = {
      acam: ["acam-stacks", "acam", "acam-stars"],
      niri: ["niri-frames", "niri-stacks", "niri", "niri-zp", "niri-combinations"],
      gmos: ["gmos", "tails"],
      hst: ["hst", "hst-sky", "hst-archive"]
    };
    function entries2(radius) {
      if (key === "hst") return data2.map((r) => {
        const sky = input["hst-sky"].find((s) => s.id === r.id && s.radius_px === radius);
        return {
          id: r.id,
          code: r.visit + " · " + r.id,
          start: +r.start_mjd,
          mid: +r.mid_mjd,
          end: +r.end_mjd,
          status: r.source_row ? "position" : "absent",
          bar: +sky.sky_sigma_e,
          value: fmt(sky.sky_sigma_e) + " e⁻",
          unit: "σ " + tr2("фона", "sky"),
          info: `HST ${r.proposal} · F350LP · 380 s · DQ ${fmt(r.flagged_pct)}% · ${tr2("Контроли", "Controls")} ${sky.used}/${sky.attempted}. ` + (r.source_row ? `${tr2("Строка", "Row")} ${r.source_row} · Δt ${fmt(r.position_minus_mid_s, 5)} s` : tr2("В таблице нет позиции для этой экспозиции.", "The table gives no position for this exposure.")),
          members: [r]
        };
      });
      if (key === "gmos") return data2.filter((r) => r.counts_e).map((r, i) => {
        const start = 58055 + sec(r.ut) / 86400;
        return {
          id: r.frame,
          code: r.filter[0] + " · S" + r.frame,
          start,
          mid: start + 150 / 86400,
          end: 58055 + sec(r.end) / 86400,
          pub: +published[i].mjd,
          status: "measurement",
          bar: +r.counts_e,
          value: fmt(r.counts_e, 0),
          unit: "e⁻",
          info: `CANFAR ${fmt(r.canfar_e)} e⁻ · Δ ${fmt(r.change_pct, 4)}%. UTEND − UTSTART = ${fmt(sec(r.end) - sec(r.ut), 3)} s. ${tr2("Середина рассчитана по номинальным 300 с.", "Midpoint uses the nominal 300 s.")}`,
          members: [r]
        };
      });
      return input[key + "-stacks"].filter((r) => r.radius_px === radius).map((s, i) => {
        const niri = key === "niri";
        const members = data2.filter((r) => niri ? r.group === s.stack && r.status === "used" : r.run === s.run);
        const midpoints = members.map((r) => +(niri ? r.mid_ut : r.mid_mjd));
        const half = (niri ? 120.001 : 100.01) / 172800;
        const pub = published[i];
        const code = niri ? "J · " + s.stack : ["r₁", "g", "r₂", "i", "r₃", "z", "r₄"][i];
        const reference = pub ? `${tr2("В статье", "Paper")} ${fmt(pub.mag)} ± ${fmt(pub.sigma_mag)} mag. ` : "";
        return {
          id: String(i + 1),
          code,
          start: midpoints[0] - half,
          end: midpoints.at(-1) + half,
          mid: mean(midpoints),
          pub: pub ? +pub.mjd : void 0,
          status: niri || s.mag_ps1 ? "measurement" : pub ? "weak" : "empty",
          bar: niri ? +s.counts : +s.snr_sky,
          unit: niri ? tr2("отсчётов", "counts") : "σ",
          value: fmt(niri ? s.counts : s.snr_sky),
          members,
          info: reference + (niri ? `J ≈ ${fmt(s.j_mko, 3)} ± ${fmt(s.partial_sigma, 3)} mag (MKO). ${tr2("Среднее отдельных кадров", "Mean of individual frames")} ${fmt(s.mean_counts)}. σ = ${fmt(s.sky_sigma)}.` : `${s.mag_ps1 ? "PS1 ≈ " + fmt(s.mag_ps1, 3) + " ± " + fmt(s.mag_noise, 3) + " mag. " : tr2("Величина не определена. ", "Magnitude undetermined. ")}F₂₅ = ${fmt(s.flux25)} ± ${fmt(s.sky_sigma25)}. ${tr2("Восстановлено при", "Recovered at")} m = 23 · ${s.recovered_23}/${s.validation}. ${tr2("Ложные срабатывания", "False positives")} · ${s.false}/${s.validation}.`)
        };
      });
    }
    function panel() {
      return `<div class="heading"><small>1I / 2017 — 2018</small><h1>${heading}</h1>
    <p>${tr2("Выберите прибор и радиус апертуры. Откройте строку, чтобы увидеть время, измерения и ссылки на кадры.", "Select an instrument and aperture radius. Open a row for times, measurements and source files.")}</p></div>
    <div class="fact-tabs obs-tabs">${devices.map(([k, v]) => `<a href="#observations/${k}" ${k === key ? 'aria-current="page"' : ""}>${v}</a>`).join("")}</div>
    <section class="obs"><div class="obs-tools">
     <label>${tr2("Радиус, пиксели", "Radius, pixels")}<select id="radius" ${key === "gmos" ? "disabled" : ""}>${options(radii.split(","), initial)}</select></label>
     <label>${tr2("Результат", "Result")}<select id="outcome"></select></label>
     <label>${tr2("Дата UTC", "UTC date")}<select id="obsdate"></select></label>
    </div><p>${descriptions[key]}</p>
    <div id="obscount" role="status"></div><div id="obslist"></div></section>
    <div id="analysis-panels"></div>
    <h2>${tr2("Данные и методика", "Data and methods")}</h2>
    <div class="actions fact-links"><a href="#read/${key === "gmos" ? "gmos" : "archives"}">${tr2("Читать главу", "Read chapter")}</a>
    <a href="${report}">${tr2("Методика на GitHub", "Method on GitHub")} ↗</a>
    <a href="#timeline">${tr2("Хронология открытий", "Discovery timeline")}</a>
    ${[...links[key], key + "-inputs"].map((v) => `<a href="${base + v}.csv" download>${v}.csv</a>`).join("")}</div>`;
    }
    function clock(r) {
      const span = r.end - r.start;
      const left = (v) => 100 * (v - r.start) / span;
      const gaps = r.members.map((m) => {
        if (!m.mid_ut && !m.mid_mjd) return "";
        const mid = Number(m.mid_ut || m.mid_mjd);
        const width = r.members.length === 1 ? span : (m.mid_ut ? 120.001 : 100.01) / 86400;
        return `<span style="left:${Math.max(0, left(mid - width / 2))}%;width:${width / span * 100}%"></span>`;
      }).join("");
      const pub = r.pub;
      const last = Math.max(r.end, r.mid, pub || 0);
      return `<div class="obs-clock" aria-hidden="true">
     <div style="width:${100 * span / (last - r.start)}%">${gaps || '<span style="width:100%"></span>'}
     <i style="left:${left(r.mid)}%"></i>${pub ? `<em style="left:${left(pub)}%"></em>` : ""}</div>
    </div><div class="obs-key">${time(r.start)} <span>● ${tr2("Середина", "Midpoint")}</span>
     ${pub ? `<b>◆ ${tr2("Статья", "Paper")}</b>` : ""} ${time(last)}</div>`;
    }
    function frameData(r, radius) {
      const rows = input["niri-frames"].filter((f) => f.stack === r.id && f.radius_px === radius);
      return `<div class="scroll" tabindex="0"><table>
     <caption>${tr2("Вычитание фона по кадрам", "Per-frame background subtraction")} · r = ${radius} px</caption>
     <thead><tr><th>${tr2("Кадр", "Frame")}</th><th>UT</th><th>Σ</th><th>${tr2("Фон / px", "Sky / px")}</th><th>px</th><th>${tr2("Сигнал", "Signal")}</th></tr></thead>
     <tbody>${rows.map((f) => {
        const row2 = r.members.find((m) => m.frame === f.frame);
        return `<tr><th scope="row">S${f.frame.padStart(4, "0")}</th><td>${row2.start_utc}</td><td>${fmt(f.aperture_sum, 1)}</td>
        <td>${fmt(f.background_per_px)}</td><td>${f.pixels}</td><td>${fmt(f.counts, 1)}</td></tr>`;
      }).join("")}</tbody></table></div>`;
    }
    function details(r, radius) {
      const diff = r.pub !== void 0 ? (r.mid - r.pub) * 86400 : null;
      const metric = (name, text2) => `<div><dt>${name}</dt><dd>${text2}</dd></div>`;
      const members = r.members.map((m) => {
        if (m.mast) return `<a href="${esc(m.mast)}">MAST · ${esc(m.id)} FLC ↗</a>`;
        const file = m.name || "N20171029S" + m.frame.padStart(4, "0") + ".fits";
        const path = input[key + "-inputs"].find((rec) => rec.file === file);
        const stamp = m.start_utc || (m.mid_mjd ? time(+m.mid_mjd) : m.ut);
        return `<a href="${esc(path.url)}">${esc(file)} · ${stamp} ↗</a>`;
      }).join("");
      return `<div class="obs-body"><p>${r.info}</p>${clock(r)}<dl>
   ${metric(tr2("Начало", "Start"), time(r.start))}
   ${metric(tr2("Среднее время", "Mean midpoint"), time(r.mid))}
   ${metric(tr2("Конец", "End"), time(r.end))}
   ${metric(tr2("В статье", "Paper"), r.pub ? time(r.pub) : "—")}
   ${metric("MJD · UTC", fmt(r.mid, 7))}
   ${diff !== null ? metric("Δt · s", fmt(diff, 2)) : ""}</dl>
   ${key === "niri" ? frameData(r, radius) : ""}
   <div class="fact-links">${members}</div></div>`;
    }
    function heatmap() {
      const trls = input.tails;
      const names2 = [...new Set(trls.map((r) => r.frame))];
      return `<h2>${tr2("Можно ли заметить хвост?", "Would a tail be visible?")}</h2>
   <p>${tr2("Добавили к точке узкий хвост. В ячейке — процент восстановлений на 58 контрольных участках. Угол отсчитывается на детекторе. Заголовки столбцов показывают поток хвоста относительно потока в апертуре точки.", "A narrow tail was added to a point source. Cells show percent recovered in 58 test patches. Angles are in detector coordinates. Columns give added flux relative to the point core.")}</p>
   <label>${tr2("Кадр", "Frame")} <select id="tail-frame">${options(names2, "0071")}</select></label>
   <div id="tail-map"></div>`;
    }
    function drawMap(frame) {
      const trials = input.tails.filter((r) => r.frame === frame);
      const control = trials[0];
      const ratios = ["0.05", "0.1", "0.2", "0.4", "0.8"];
      const lines = Array.from({ length: 8 }, (_, i) => {
        const cells = ratios.map((ratio) => {
          const t = trials.find((t2) => t2.tail_ratio === ratio && +t2.angle_deg === i * 45);
          const rate = +t.detections / +t.validation;
          return `<td><b>${fmt(100 * rate, 1)}%</b><span class="muted">${fmt(t.peak_e_arcsec2, 0)}</span><div class="obs-track"><i style="width:${rate * 100}%"></i></div></td>`;
        });
        return `<tr><th scope="row">${45 * i}°</th>${cells.join("")}</tr>`;
      });
      document.getElementById("tail-map").innerHTML = `<p>${tr2("Под процентом — пиковая яркость добавки в e⁻/arcsec². Ложные срабатывания", "Peak added brightness in e⁻/arcsec² below each percentage. False positives")} · ${control.detections}/${control.validation}.</p>
    <div class="scroll" tabindex="0"><table><thead><tr><th scope="col">°</th>${ratios.map((r) => `<th scope="col">+${Number(r) * 100}%</th>`).join("")}</tr></thead>
    <tbody>${lines.join("")}</tbody></table></div>
    <p>${tr2("Ни один из шести кадров цели не превысил порог. Опыт проверяет только эту модель хвоста.", "The target stayed below threshold in all six frames. This test only covers the injected morphology.")}</p>`;
    }
    function controls() {
      const radius = document.querySelector("#radius");
      const status = document.querySelector("#outcome");
      const date = document.querySelector("#obsdate");
      const all2 = `<option value="">${tr2("Все", "All")}</option>`;
      const extra = document.getElementById("analysis-panels");
      const notes = {
        acam: tr2("Время начала и конца охватывает всю серию. Δt — среднее время середин экспозиций минус эпоха статьи. Ошибки PS1 учитывают только фон. Авторы применяли систему SDSS.", "The interval spans the entire run. Δt is the mean exposure midpoint minus the published epoch. PS1 errors include sky noise only. The authors used SDSS."),
        niri: tr2("Время по UT. При использовании MJD_OBS середина сдвигается примерно на 191 с, что воспроизводит опубликованные эпохи. S0048 отсутствует в серии CANFAR. S0052 исключён по результатам реконструкции. Погрешности частичные.", "Times use UT. Using MJD_OBS shifts midpoints by about 191 s and reproduces the published epochs. S0048 is outside the CANFAR sequence. The reconstruction excludes S0052. Errors are partial."),
        hst: tr2("Номера слева обозначают посещение и экспозицию. В заголовках 380 с, в статье 370 с. Средняя метка сверена с таблицей астрометрии.", "The left column gives set and exposure IDs. Headers give 380 s and the paper gives 370 s. Midpoints were checked against the astrometry table."),
        gmos: tr2("Для S0045 и S0046 время окончания в заголовке отличается от ожидаемого. Величина Δt сравнивает середину номинальной выдержки с меткой статьи.", "The recorded end differs from expectation for S0045 and S0046. Δt compares nominal midpoint with the published time.")
      };
      extra.innerHTML = `<p class="obs-note">${notes[key]}</p>` + (key === "gmos" ? heatmap() : "");
      if (key === "gmos") {
        const selector = document.querySelector("#tail-frame");
        selector.onchange = () => drawMap(selector.value);
        drawMap(selector.value);
      }
      const first = entries2(initial);
      date.innerHTML = all2 + options([...new Set(first.map((r) => day(r.start)))]);
      const draw = () => {
        const rows = entries2(radius.value);
        const current = status.value;
        status.innerHTML = all2 + [...new Set(rows.map((r) => r.status))].map((s) => `<option value="${s}">${label(s)}</option>`).join("");
        if (rows.some((r) => r.status === current)) status.value = current;
        const max = Math.max(...rows.map((r) => r.bar));
        const list = rows.filter((r) => (!status.value || r.status === status.value) && (!date.value || day(r.start) === date.value));
        const opened = document.querySelector(".obs-row[open]")?.dataset.id;
        document.getElementById("obscount").textContent = instrument + " · " + list.length + " / " + sizes + " · UTC";
        const table = document.getElementById("obslist");
        table.innerHTML = list.map((r, i) => {
          const first2 = i === 0 || day(r.start) !== day(list[i - 1].start);
          return (first2 ? `<h3>${day(r.start)}</h3>` : "") + `<details data-id="${r.id}" class="obs-row ${r.status}" ${opened === r.id ? "open" : ""}>
        <summary><span><b>${r.code}</b><time datetime="${iso(r.mid)}">${time(r.mid)}</time></span>
        <span class="obs-track" aria-hidden="true"><i style="width:${Math.max(0, r.bar / max * 100)}%"></i></span>
        <span class="obs-value">${r.value} ${r.unit}</span><span class="obs-mark">${label(r.status)}</span></summary>
        ${details(r, radius.value)}</details>`;
        }).join("") || `<p>${tr2("Совпадений нет. Измените дату или результат.", "No matches. Change the date or result.")}</p>`;
      };
      radius.onchange = status.onchange = date.onchange = draw;
      draw();
    }
    return { panel, controls };
  }

  // ../research/claims.json
  var claims_default = [
    {
      id: "irac-flux",
      object: "1I",
      chapter: "physical-properties",
      epoch: "2017-11-21/22 UT",
      instrument: "Spitzer · IRAC CH2 · 4.5 µm",
      aperture: "PSF",
      model: "Point source · mosaic",
      source: "O06",
      version: "arXiv:1811.08072v1",
      url: "https://arxiv.org/pdf/1811.08072v1#page=4",
      locator: "PDF 2, 4, 6 · Fig. 3",
      quantity: "Fν",
      kind: "upper",
      value: 0.3,
      unit: "µJy",
      error_minus: null,
      error_plus: null,
      confidence: "3σ",
      excerpt: "σ ≈ 0.10 µJy per PSF",
      calculation: "scripts/claims.py",
      formula: "3 × 0.10 = 0.30",
      checked: "2026-12-17",
      ru: {
        title: "Поток на 4,5 мкм",
        note: "По искусственным источникам в мозаике оценили шум. Это порог для точечного источника. На краю поля авторы оценили его в 0,32 мкЯн и для анализа приняли общий предел 0,30."
      },
      en: {
        title: "Flux density at 4.5 µm",
        note: "Artificial sources in the mosaic give the noise per PSF. The authors adopted a global point-source limit of 0.30 µJy despite a local value of 0.32 at the edge."
      },
      related: [
        "irac-co2"
      ]
    },
    {
      id: "irac-co2",
      object: "1I",
      chapter: "physical-properties",
      epoch: "2017-11-21/22 UT",
      instrument: "Spitzer · IRAC CH2 · 4.5 µm",
      aperture: "6 px · r = 5.2″ (Afρ)",
      model: "IRAC CH2 → Q · fluorescence",
      source: "O06",
      version: "arXiv:1811.08072v1",
      url: "https://arxiv.org/pdf/1811.08072v1#page=8",
      locator: "PDF 8 · Afρ, Q(CO₂)",
      quantity: "Q(CO₂)",
      kind: "upper",
      value: 9e22,
      unit: "molecules/s",
      error_minus: null,
      error_plus: null,
      confidence: "3σ",
      excerpt: "0.30 µJy → 9 × 10²² s⁻¹",
      calculation: "scripts/claims.py",
      formula: "9 × 10²² / 0.30 = 3 × 10²³ s⁻¹ µJy⁻¹",
      checked: "2026-12-17",
      ru: {
        title: "Предел выхода углекислого газа",
        note: "Эффективный коэффициент получен из двух чисел статьи. Он применим к этой геометрии. Радиус 5,2″ указан для расчёта пыли. Самостоятельную калибровку IRAC этот тест не выполняет."
      },
      en: {
        title: "Carbon dioxide production limit",
        note: "The coefficient is inferred from two published values for this geometry. The stated radius describes the dust calculation. This check does not independently calibrate IRAC."
      },
      related: [
        "irac-flux",
        "co-original",
        "co-revised"
      ]
    },
    {
      id: "co-original",
      object: "1I",
      chapter: "physical-properties",
      epoch: "2017-11-21/22 UT",
      instrument: "Spitzer · IRAC CH2 · 4.5 µm",
      aperture: "6 px · r = 5.2″ (Afρ)",
      model: "IRAC CH2 → Q · fluorescence",
      source: "O06",
      version: "arXiv:1811.08072v1",
      url: "https://arxiv.org/pdf/1811.08072v1#page=8",
      locator: "PDF 8 · Q(CO)",
      quantity: "Q(CO)",
      kind: "upper",
      value: 9e21,
      unit: "molecules/s",
      error_minus: null,
      error_plus: null,
      confidence: "3σ",
      excerpt: "Q(CO₂) < 9 × 10²² s⁻¹",
      calculation: "scripts/claims.py",
      formula: "9 × 10²² × 0.1 ≈ 9 × 10²¹",
      checked: "2026-12-17",
      ru: {
        title: "Первоначальный предел CO",
        note: "Историческая оценка. В O06 при масштабировании применили отношение эффективностей в прямом направлении. Для физического сравнения используйте пересчёт H18."
      },
      en: {
        title: "Original CO limit",
        note: "Historical value. O06 scaled by the efficiency ratio in the forward direction. Use the H18 conversion for physical comparisons."
      },
      related: [
        "co-revised",
        "irac-co2"
      ]
    },
    {
      id: "co-revised",
      object: "1I",
      chapter: "physical-properties",
      epoch: "2017-11-21/22 UT",
      instrument: "Spitzer · IRAC CH2 · 4.5 µm",
      aperture: "O06 · IRAC CH2",
      model: "Haser · g(CO)/g(CO₂) ≈ 0.1",
      source: "H18",
      version: "arXiv:2107.06834v1",
      url: "https://arxiv.org/pdf/2107.06834v1#page=9",
      locator: "PDF 9 · §4, Eq. 20, n. 3",
      quantity: "Q(CO)",
      kind: "upper",
      value: 9e23,
      unit: "molecules/s",
      error_minus: null,
      error_plus: null,
      confidence: "3σ (O06)",
      excerpt: "g(CO) = 2.46 × 10⁻⁴, g(CO₂) = 2.86 × 10⁻³",
      calculation: "scripts/claims.py",
      formula: "9 × 10²² / 0.1 ≈ 9 × 10²³",
      checked: "2026-12-17",
      ru: {
        title: "Пересмотренный предел CO",
        note: "При той же яркости более слабой флуоресценции соответствует больше молекул. H18 округляют отношение до 0,1. Поэтому предел выше в 100 раз. С точными напечатанными g получилось бы около 1,05 × 10²⁴. Наблюдение одно."
      },
      en: {
        title: "Revised CO limit",
        note: "Weaker fluorescence requires more molecules for the same flux. H18 round the ratio to 0.1, increasing the limit by a factor of 100. The printed g values would give about 1.05 × 10²⁴. Both estimates use one observation."
      },
      related: [
        "co-original",
        "irac-flux",
        "irac-co2"
      ]
    },
    {
      id: "orbit-paper",
      object: "1I",
      chapter: "acceleration",
      epoch: "2017-10 / 2018-01",
      instrument: "Ground + HST",
      aperture: null,
      model: "Micheli et al. · gravity only",
      source: "O05",
      version: "Nature 559 (2018) · ESO eso1820a",
      url: "https://www.eso.org/public/archives/releases/sciencepapers/eso1820/eso1820a.pdf#page=3",
      locator: "PDF 3 · dataset",
      quantity: "N",
      kind: "reported",
      value: 207,
      unit: "positions",
      error_minus: null,
      error_plus: null,
      confidence: null,
      excerpt: "177 + 30 · 414 coordinates",
      calculation: "scripts/claims.py",
      formula: "177 + 30 = 414 / 2",
      checked: "2026-12-17",
      ru: {
        title: "Позиции в тексте статьи",
        note: "Одна позиция даёт две координаты. Из суммы нельзя узнать, какие именно строки приняли авторы."
      },
      en: {
        title: "Positions in the paper",
        note: "Each position supplies two coordinates. The total cannot identify the individual accepted rows."
      },
      related: [
        "orbit-sheet",
        "residual-paper"
      ]
    },
    {
      id: "residual-paper",
      object: "1I",
      chapter: "acceleration",
      epoch: "2017-10 / 2018-01",
      instrument: "Ground + HST",
      aperture: null,
      model: "Micheli et al. · gravity only",
      source: "O05",
      version: "Nature 559 (2018) · ESO eso1820a",
      url: "https://www.eso.org/public/archives/releases/sciencepapers/eso1820/eso1820a.pdf#page=4",
      locator: "PDF 4 · Fig. 2",
      quantity: "N(>3σ)",
      kind: "reported",
      value: 25,
      unit: "positions",
      error_minus: null,
      error_plus: null,
      confidence: null,
      excerpt: "25 / 207 · N(>5σ) = 10",
      calculation: "scripts/claims.py",
      formula: "100 × 25 / 207 ≈ 12.08%",
      checked: "2026-12-17",
      ru: {
        title: "Отклонения за 3σ в статье",
        note: "Это число позиций в описании гравитационного решения. Проверяем долю. Для воспроизведения самих 25 нужна авторская маска и обработка."
      },
      en: {
        title: "Outliers beyond 3σ in the paper",
        note: "This count refers to the authors’ gravitational solution. We check the fraction. Recovering the count itself needs their selection and processing."
      },
      related: [
        "orbit-paper",
        "residual-sheet"
      ]
    },
    {
      id: "orbit-sheet",
      object: "1I",
      chapter: "acceleration",
      epoch: "2017-10 / 2018-01",
      instrument: "Ground + HST",
      aperture: null,
      model: "MOESM2 · ab · Accept = 1",
      data: "data/astrometry/residuals.csv",
      source: "O05",
      version: "MOESM2 · SHA256 7ce4d594c743e72da805cec0f3f94eca6ad99524fd16a8ff7dd73659864dd91b",
      url: "https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-018-0254-4/MediaObjects/41586_2018_254_MOESM2_ESM.xlsx",
      locator: "ab · 2–217 · Accept",
      quantity: "N",
      kind: "recalculated",
      value: 209,
      unit: "positions",
      error_minus: null,
      error_plus: null,
      confidence: null,
      excerpt: "216 − 7 · 179 + 30",
      calculation: "scripts/claims.py",
      formula: "Σ(Accept = 1) = 209",
      checked: "2026-12-17",
      ru: {
        title: "Позиции по флагу приложения",
        note: "Сохраняем все строки с единицей. Разница с текстом составляет две наземные позиции по числу. Их идентичность неизвестна."
      },
      en: {
        title: "Positions flagged in the supplement",
        note: "Keep every row flagged 1. The ground-based count differs by two. The identities of the discrepant rows are unknown."
      },
      related: [
        "orbit-paper",
        "residual-sheet"
      ]
    },
    {
      id: "residual-sheet",
      object: "1I",
      chapter: "acceleration",
      epoch: "2017-10 / 2018-01",
      instrument: "Ground + HST",
      aperture: null,
      model: "MOESM2 · ab · Accept = 1",
      data: "data/astrometry/residuals.csv",
      source: "O05",
      version: "MOESM2 · SHA256 7ce4d594c743e72da805cec0f3f94eca6ad99524fd16a8ff7dd73659864dd91b",
      url: "https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-018-0254-4/MediaObjects/41586_2018_254_MOESM2_ESM.xlsx",
      locator: "ab · 2–217 · RA, Dec",
      quantity: "N(>3σ)",
      kind: "recalculated",
      value: 30,
      unit: "positions",
      error_minus: null,
      error_plus: null,
      confidence: null,
      excerpt: "19 + 11 · 30 / 209",
      calculation: "scripts/claims.py",
      formula: "max(|Δα* / σα|, |Δδ / σδ|) > 3",
      checked: "2026-12-17",
      ru: {
        title: "Отклонения за 3σ по приложению",
        note: "Позицию учитываем один раз, даже если порог превысили обе компоненты. Исключив любые две строки при фиксированных остатках, можно получить минимум 28. Повторная подгонка меняет и другие остатки."
      },
      en: {
        title: "Outliers beyond 3σ in the supplement",
        note: "Count a position once even if both components exceed the threshold. Removing any two rows at fixed residuals leaves at least 28. Refitting can move other residuals."
      },
      related: [
        "residual-paper",
        "orbit-sheet"
      ]
    },
    {
      id: "methane-v3",
      object: "3I",
      chapter: "atlas",
      epoch: "2025-12-23 UT",
      instrument: "JWST · NIRSpec IFU",
      aperture: "Ø 1.5″",
      model: "CH₃D / CH₄ · PSG",
      source: "C86",
      version: "arXiv:2603.20445v3 · 2026-10-25",
      url: "https://arxiv.org/pdf/2603.20445v3#page=6",
      locator: "PDF 6 · Table 1 + text, PDF 11",
      quantity: "D/H (CH₄)",
      kind: "measurement",
      value: 3.33,
      unit: "%",
      error_minus: 0.31,
      error_plus: 0.31,
      confidence: null,
      excerpt: "Q(CH₃D) / Q(CH₄) ≈ 0.25 / 1.90",
      calculation: "scripts/claims.py",
      formula: "100 × 0.25 / (4 × 1.90) ≈ 3.29%",
      checked: "2026-12-17",
      ru: {
        title: "Метан в препринте v3",
        note: "При малой доле тяжёлого изотопа учитываем четыре атома H. Округлённые расходы дают приближение в пределах опубликованной ошибки. Значение в тексте сохраняем без замены."
      },
      en: {
        title: "Methane in preprint v3",
        note: "Use four hydrogen sites in the dilute approximation. Rounded production rates give an estimate within the quoted uncertainty. The card retains the value in the text."
      },
      related: [
        "methane-journal"
      ]
    },
    {
      id: "methane-journal",
      object: "3I",
      chapter: "atlas",
      epoch: "2025-12-23 09:32–15:06 UT · Zenodo 23246274",
      instrument: "JWST · NIRSpec IFU",
      aperture: "Ø 1.5″",
      model: "CH₃D / CH₄ · PSG · Zenodo 23246274",
      source: "C86",
      version: "Nature Astronomy · 2026-10-23",
      url: "https://doi.org/10.1038/s41550-026-03002-5",
      locator: "Supplementary Data Table 2 · p. 5 · order 2",
      quantity: "D/H (CH₄)",
      kind: "measurement",
      value: 3.18,
      unit: "%",
      error_minus: 0.3,
      error_plus: 0.3,
      confidence: null,
      excerpt: "3.18 ± 0.30%",
      calculation: "scripts/claims.py",
      formula: "100 × 2.36 / (4 × 18.56) ≈ 3.18% · Δ(v3) = 0.15 pp",
      checked: "2026-12-17",
      ru: {
        title: "Метан в журнале",
        note: "Спектры автора подтверждают дату и диаметр апертуры. Таблица 2 приложения даёт темпы выделения в 10²⁵ с⁻¹, у v3 единица в десять раз больше. В журнале при смене порядка полинома получено 3,18–3,26%. Это одна серия."
      },
      en: {
        title: "Methane in the journal",
        note: "The archived spectra confirm date and aperture. Supplementary Table 2 uses 10²⁵ s⁻¹, a tenth of the v3 unit. The journal results span 3.18–3.26% across baseline orders applied to the same series."
      },
      related: [
        "methane-v3",
        "water-journal"
      ]
    },
    {
      id: "water-joint",
      object: "3I",
      chapter: "atlas",
      epoch: "2025-11-04 UT",
      instrument: "ALMA · ACA",
      aperture: "ACA · synthesized beam",
      model: "SUBLIME · HDO + H₂O + CH₃OH",
      source: "C105",
      version: "Nature Astronomy 10 · 2026-04-23",
      url: "https://doi.org/10.1038/s41550-026-02850-5",
      locator: "Fig. 3 · nominal scenario",
      quantity: "D/H (H₂O)",
      kind: "lower",
      value: 0.46,
      unit: "%",
      error_minus: null,
      error_plus: null,
      confidence: null,
      excerpt: "HDO/H₂O > 9.2 × 10⁻³",
      calculation: "scripts/claims.py",
      formula: "100 × 0.0092 / 2 = 0.46%",
      checked: "2026-12-17",
      ru: {
        title: "Вода по совместной модели ALMA",
        note: "Возбуждение метанола косвенно ограничивает выход воды. Результат зависит от состава газа. Спектральной регистрации самой H₂O здесь нет."
      },
      en: {
        title: "Water from the joint ALMA model",
        note: "Methanol excitation indirectly constrains water production. The result depends on gas composition. There is no formal spectroscopic H₂O detection here."
      },
      related: [
        "water-lines",
        "water-journal"
      ]
    },
    {
      id: "water-lines",
      object: "3I",
      chapter: "atlas",
      epoch: "2025-11-04 UT",
      instrument: "ALMA · ACA",
      aperture: "ACA · synthesized beam",
      model: "SUBLIME · HDO + H₂O",
      source: "C105",
      version: "Nature Astronomy 10 · 2026-04-23",
      url: "https://doi.org/10.1038/s41550-026-02850-5",
      locator: "Fig. 3 · conservative scenario",
      quantity: "D/H (H₂O)",
      kind: "lower",
      value: 0.66,
      unit: "%",
      error_minus: null,
      error_plus: null,
      confidence: null,
      excerpt: "Q(H₂O) < 6.5 × 10²⁸ s⁻¹ · P99",
      calculation: "scripts/claims.py",
      formula: "100 × 6.6 × 10⁻³ = 0.66%",
      checked: "2026-12-17",
      ru: {
        title: "Вода по двум линиям ALMA",
        note: "99-й процентиль относится к верхнему пределу выхода воды. У D/H своя нижняя граница. Два сценария используют общие данные, их нельзя усреднять."
      },
      en: {
        title: "Water from two ALMA lines",
        note: "The 99th percentile applies to the upper water production limit. D/H has its own lower bound. Both scenarios use overlapping data and must not be averaged."
      },
      related: [
        "water-joint",
        "water-journal"
      ]
    },
    {
      id: "water-v1",
      object: "3I",
      chapter: "atlas",
      epoch: "2025-12-23 UT",
      instrument: "JWST · NIRSpec IFU",
      aperture: "Q-curve · 5 outer annuli",
      model: "Qₜ(HDO) / Qₜ(H₂O)",
      source: "C104",
      version: "arXiv:2603.06911v1 · 2026-03-06",
      url: "https://arxiv.org/pdf/2603.06911v1#page=13",
      locator: "PDF 13 · Methods",
      quantity: "D/H (H₂O)",
      kind: "measurement",
      value: 0.95,
      unit: "%",
      error_minus: 0.06,
      error_plus: 0.06,
      confidence: null,
      excerpt: "HDO/H₂O = (1.90 ± 0.13) × 10⁻²",
      calculation: "scripts/claims.py",
      formula: "1.90 / 2 = 0.95%",
      checked: "2026-12-17",
      ru: {
        title: "Вода в препринте JWST",
        note: "Для оценки атомного отношения делим молекулярное на два. Версия измерения совпадает с журнальной по объекту и эпохе."
      },
      en: {
        title: "Water in the JWST preprint",
        note: "Divide the molecular ratio by two for the atomic estimate. The target and observing epoch are shared with the journal version."
      },
      related: [
        "water-journal"
      ]
    },
    {
      id: "water-journal",
      object: "3I",
      chapter: "atlas",
      epoch: "2025-12-23 UT",
      instrument: "JWST · NIRSpec IFU",
      aperture: "Q-curve · 5 outer annuli",
      model: "Qₜ(HDO) / Qₜ(H₂O)",
      source: "C104",
      version: "Nature 655 · 2026-06-22",
      url: "https://doi.org/10.1038/s41586-026-10771-6",
      locator: "Methods · HDO · Extended Data Fig. 1a",
      quantity: "D/H (H₂O)",
      kind: "measurement",
      value: 0.98,
      unit: "%",
      error_minus: 0.06,
      error_plus: 0.06,
      confidence: "1σ",
      excerpt: "HDO/H₂O = (1.95 ± 0.13) × 10⁻²",
      calculation: "scripts/claims.py",
      formula: "1.95 / 2 = 0.975% ≈ 0.98%",
      checked: "2026-12-17",
      ru: {
        title: "Вода в журнале Nature",
        note: "Использованы скорости выхода из внешних колец. Сохраняем округление и погрешность авторов. Сравнивать с ALMA можно только с учётом разницы эпох, методов и вида ограничения."
      },
      en: {
        title: "Water in Nature",
        note: "Production rates come from outer annuli. We retain the authors’ rounding and uncertainty. Comparison with ALMA requires accounting for epoch, method and the type of bound."
      },
      related: [
        "water-v1",
        "water-joint",
        "water-lines",
        "methane-journal"
      ]
    },
    {
      id: "ata-power",
      object: "1I",
      chapter: "technosignatures",
      epoch: "2017-11-23 / 2017-12-05",
      instrument: "Allen Telescope Array · 1–10 GHz",
      aperture: "100 kHz · spectral channel",
      model: "Isotropic · 1 GHz",
      source: "O19",
      version: "arXiv:1808.09355v2 · 2019-02-06",
      url: "https://arxiv.org/pdf/1808.09355v2#page=11",
      locator: "PDF 1, Fig. 3 (9), Erratum (11)",
      quantity: "P (1 GHz)",
      kind: "upper",
      value: 10,
      unit: "W",
      error_minus: null,
      error_plus: null,
      confidence: "7.5σ",
      excerpt: "1 GHz · 0.01 Jy · 30 mW → 10 W",
      calculation: "scripts/claims.py",
      formula: "0.030 × √100000 ≈ 9.49 W ≈ 10 W",
      checked: "2026-12-17",
      ru: {
        title: "Мощность изотропного передатчика",
        note: "В исправлении от 11 января 2019 года авторы пересчитали шкалу мощности для каналов 100 кГц. Значение при 1 ГГц относится к чистому от помех участку. Отсутствие сигнала в этих данных не говорит об источниках вне обследованных частот и времени."
      },
      en: {
        title: "Isotropic transmitter power",
        note: "The 11 January 2019 erratum revised the power scale for 100 kHz channels. The 1 GHz value applies to an interference-free region. A null result here cannot constrain signals outside the observed times and frequencies."
      },
      related: []
    },
    {
      id: "aug-ratio",
      object: "3I",
      chapter: "comparison",
      epoch: "2025-08-06 UT",
      instrument: "JWST/NIRSpec",
      aperture: "Δr 0.625″",
      model: "Q-curve",
      source: "C02",
      version: "arXiv:2508.18209v3",
      url: "https://arxiv.org/pdf/2508.18209v3#page=1",
      locator: "Abstract · p. 1 / Q-curve · p. 5",
      quantity: "CO₂/H₂O",
      kind: "measurement",
      value: 7.6,
      unit: "1",
      error_minus: 0.3,
      error_plus: 0.3,
      confidence: null,
      excerpt: "7.6 ± 0.3",
      calculation: "scripts/claims.py",
      formula: "17.0 / 2.23 ≈ 7.6",
      checked: "2026-12-17",
      ru: {
        title: "До перигелия · CO₂/H₂O",
        note: "По радиальным профилям. В центральном круге измерена другая активность воды. Нельзя смешивать эти оценки."
      },
      en: {
        title: "Inbound · CO₂/H₂O",
        note: "Derived from radial profiles. The central aperture gives a different water rate. Keep the extraction methods matched."
      },
      related: [
        "dec-ratio"
      ]
    },
    {
      id: "dec-ratio",
      object: "3I",
      chapter: "comparison",
      epoch: "2025-12-23 UT",
      instrument: "JWST/NIRSpec",
      aperture: "r 1.6–1.8″",
      model: "Table1",
      source: "C03",
      version: "ApJL · 2026",
      url: "https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5",
      locator: "Table 1 · 23 Dec · p. 5",
      quantity: "CO₂/H₂O",
      kind: "measurement",
      value: 1.03,
      unit: "1",
      error_minus: 0.08,
      error_plus: 0.08,
      confidence: null,
      excerpt: "103 ± 8 %",
      calculation: "scripts/claims.py",
      formula: "15.9 / 15.5 ≈ 1.03",
      checked: "2026-12-17",
      ru: {
        title: "После перигелия · CO₂/H₂O",
        note: "Прямое отношение в таблице согласуется с темпами выделения. Доли из §4.1 дают 0,955. Их ковариация неизвестна."
      },
      en: {
        title: "Outbound · CO₂/H₂O",
        note: "The direct table ratio agrees with the rates. The fractions in §4.1 give 0.955. Their covariance is unavailable."
      },
      related: [
        "aug-ratio",
        "miri-water1"
      ]
    },
    {
      id: "miri-water1",
      object: "3I",
      chapter: "comparison",
      epoch: "2025-12-16 UT",
      instrument: "JWST/MIRI",
      aperture: "Ø 2–3″",
      model: "PSG-OPR3",
      source: "C106",
      version: "arXiv:2601.22034v2",
      url: "https://arxiv.org/pdf/2601.22034v2#page=4",
      locator: "§3.1 · observation 6 · p. 4",
      quantity: "Q(H₂O)",
      kind: "measurement",
      value: 378e25,
      unit: "molecules/s",
      error_minus: 3e25,
      error_plus: 3e25,
      confidence: null,
      excerpt: "(3.78 ± 0.03) × 10²⁷ s⁻¹",
      calculation: "scripts/claims.py",
      formula: "Q(CO₂) / Q(H₂O) = 8.70 / 3.78 ≈ 2.30",
      checked: "2026-12-17",
      ru: {
        title: "Вода в кольце MIRI",
        note: "Для проверки отношения взят CO₂ предыдущего вечера. Радиусы кольца 1–1,5″. В модели отношение орто- и параводы фиксировано на 3."
      },
      en: {
        title: "Water in the MIRI annulus",
        note: "The ratio uses CO₂ from the previous evening. The annulus spans radii 1–1.5″. The water ortho-to-para ratio was fixed at 3."
      },
      related: [
        "swan-15",
        "dec-ratio"
      ]
    },
    {
      id: "swan-15",
      object: "3I",
      chapter: "comparison",
      epoch: "2025-12-16 UT",
      instrument: "SOHO/SWAN",
      aperture: "≈5e6 km",
      model: "Lyα",
      source: "C89",
      version: "arXiv:2601.15443v2",
      url: "https://arxiv.org/pdf/2601.15443v2#page=8",
      locator: "Table 1 · 16.5 Dec · p. 8",
      quantity: "Q(H₂O)",
      kind: "measurement",
      value: 113e26,
      unit: "molecules/s",
      error_minus: 48e26,
      error_plus: 48e26,
      confidence: null,
      excerpt: "(1.13 ± 0.48) × 10²⁸ s⁻¹",
      calculation: "scripts/claims.py",
      formula: "Q(SWAN) / Q(MIRI) = 11.3 / 3.78 ≈ 2.99",
      checked: "2026-12-17",
      ru: {
        title: "Вода по водороду SWAN",
        note: "Средняя эпоха 16,5 декабря. Ошибка суммарная и включает 25% калибровки. По частному нельзя определить долю воды от зёрен."
      },
      en: {
        title: "Water from SWAN hydrogen",
        note: "Mean epoch 16.5 December. The total uncertainty includes 25% calibration. The quotient cannot determine the grain share."
      },
      related: [
        "miri-water1"
      ]
    }
  ];

  // ../research/relations.json
  var relations_default = [
    {
      kind: "conversion",
      source: "O06",
      target: "H18",
      first: "co-original",
      second: "co-revised",
      url: "https://arxiv.org/pdf/2107.06834v1#page=9",
      ru: "Изменено направление пересчёта по эффективности флуоресценции. Предел CO вырос в 100 раз при том же сигнале IRAC.",
      en: "The conversion inverts the fluorescence efficiency ratio. The CO limit increases a hundredfold for the same IRAC signal."
    },
    {
      kind: "correction",
      source: "C43",
      target: null,
      first: null,
      second: null,
      url: "https://doi.org/10.1038/s41550-021-01367-3",
      ru: "Издатель дополнил сведения об аффилиации Эрика Виллара. Вывод о размерах частиц не изменился.",
      en: "The publisher added an affiliation for Eric Villard. The grain-size inference is unchanged."
    },
    {
      kind: "versions",
      source: "C86",
      target: null,
      first: "methane-v3",
      second: "methane-journal",
      url: "https://doi.org/10.1038/s41550-026-03002-5",
      ru: "В журнале D/H метана ниже на 0,15 процентного пункта. Версия arXiv v3 датирована двумя днями позже.",
      en: "The journal methane D/H is 0.15 percentage points lower. The arXiv v3 posting came two days later."
    },
    {
      kind: "versions",
      source: "C104",
      target: null,
      first: "water-v1",
      second: "water-journal",
      url: "https://doi.org/10.1038/s41586-026-10771-6",
      ru: "В журнале D/H воды выше на 0,03 процентного пункта. Это две оценки одной серии наблюдений.",
      en: "The journal water D/H is 0.03 percentage points higher. Both estimates use the same observing series."
    },
    {
      kind: "sample",
      source: "O05",
      target: null,
      first: "orbit-paper",
      second: "orbit-sheet",
      url: "https://doi.org/10.1038/s41586-018-0254-4",
      ru: "Текст и флаг приложения дают разные выборки. Набор из статьи пока нельзя однозначно восстановить.",
      en: "The paper and supplement flags give different counts. The published sample cannot yet be uniquely identified."
    },
    {
      kind: "model",
      source: "C105",
      target: null,
      first: "water-joint",
      second: "water-lines",
      url: "https://doi.org/10.1038/s41550-026-02850-5",
      ru: "Два сценария анализа общего спектра ALMA дают разные нижние границы D/H.",
      en: "Two analyses of the same ALMA data yield different lower bounds on D/H."
    },
    {
      kind: "erratum",
      source: "O19",
      target: null,
      first: "ata-power",
      second: null,
      url: "https://arxiv.org/pdf/1808.09355v2#page=11",
      ru: "Внутри PDF исправлена шкала мощности передатчика в 316 раз. Измерения потока и отсутствие сигнала сохранились.",
      en: "The in-document erratum raises the transmitter power scale by about 316. Flux measurements and the null detection stand."
    }
  ];

  // src/evidence.ts
  var groups = [
    ["physical-properties", "Spitzer · CO", "Spitzer · CO"],
    ["acceleration", "Орбита", "Orbit"],
    ["atlas", "Изотопы", "Isotopes"],
    ["comparison", "Газ и вода", "Gas and water"],
    ["technosignatures", "Радиопоиск", "Radio search"]
  ];
  var kinds = {
    upper: ["Верхний предел", "Upper limit"],
    lower: ["Нижний предел", "Lower limit"],
    measurement: ["Измерение", "Measurement"],
    reported: ["По статье", "Reported"],
    recalculated: ["Пересчёт", "Recalculated"]
  };
  var relationsKey = {
    correction: ["Поправка издателя", "Publisher correction"],
    conversion: ["Пересчёт", "Reanalysis"],
    erratum: ["Исправление в тексте", "In-document correction"],
    sample: ["Отбор данных", "Sample selection"],
    model: ["Варианты модели", "Model variants"],
    versions: ["Версии статьи", "Paper versions"]
  };
  function evidence(lang2, esc) {
    const tr2 = (ru, en) => lang2 === "ru" ? ru : en;
    const label = (labels2) => labels2[lang2 === "ru" ? 0 : 1];
    const name = tr2("Откуда это известно?", "How do we know?");
    const catalogue2 = tr2("Проверка чисел", "Evidence explorer");
    const format = (x) => x.toLocaleString(lang2, { maximumFractionDigits: 5, useGrouping: false });
    function result(c) {
      const prefix = c.kind === "upper" ? "&lt; " : c.kind === "lower" ? "&gt; " : "";
      const plus = c.error_plus, minus = c.error_minus;
      const scientific = (x) => x >= 1e6 ? x.toExponential().split("e+").map((s, i) => i ? " × 10<sup>" + s + "</sup>" : format(Number(s))).join("") : format(x);
      const errors = plus === null || minus === null ? "" : plus === minus ? " ± " + scientific(plus) : " +" + format(plus) + " / −" + format(minus);
      const unit = c.unit === "1" ? "" : c.unit === "positions" ? tr2("позиций", "positions") : c.unit === "molecules/s" ? tr2("молекул/с", "molecules/s") : c.unit;
      return prefix + scientific(c.value) + errors + " " + esc(unit);
    }
    function ref(c) {
      return `<a class="fact-ref" href="#claim/${c.id}">${esc(c[lang2].title)} <b>${result(c)}</b></a>`;
    }
    function card(c, single2 = false) {
      const fields = [
        [tr2("Версия", "Version"), c.version],
        [tr2("Где искать", "Locator"), c.locator],
        [tr2("Наблюдения", "Observation"), c.epoch],
        [tr2("Инструмент", "Instrument"), c.instrument],
        [tr2("Апертура или канал", "Aperture or channel"), c.aperture ?? tr2("Не применяется", "Not applicable")],
        [tr2("Модель", "Model"), c.model],
        [tr2("Уровень", "Level"), c.confidence ?? tr2("Не указан для этой величины", "Not specified for this quantity")],
        [tr2("Дата сверки", "Checked"), c.checked]
      ];
      const data2 = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(c, null, 2));
      return `<section class="fact" data-claim="${c.id}">
    <div class="stamp"><small>${c.object} · ${c.source}</small><strong>${label(kinds[c.kind])}</strong></div>
    <h2><a href="#claim/${c.id}">${esc(c[lang2].title)}</a></h2>
    <div class="number">${result(c)}</div>
    <details ${single2 ? "open" : ""}><summary>${name}</summary>
     <p class="formula">${esc(c.excerpt)}<br><b>${esc(c.formula)}</b></p>
     <p>${esc(c[lang2].note)}</p>
     <dl>${fields.map(([field2, value2]) => `<div><dt>${field2}</dt><dd>${esc(value2)}</dd></div>`).join("")}</dl>
     <div class="fact-links"><a href="${esc(c.url)}">${tr2("Первоисточник", "Original source")} ↗</a>
       <a href="#paper/${c.source}">${tr2("Статья", "Paper")} ${c.source}</a>
       <a href="#read/${c.chapter}">${tr2("Глава", "Chapter")}</a>
       ${c.chapter === "comparison" ? '<a href="#compare/audit">' + tr2("Проверка данных", "Data checks") + "</a>" : ""}
       ${c.id === "methane-journal" ? '<a href="https://static-content.springer.com/esm/art%3A10.1038%2Fs41550-026-03002-5/MediaObjects/41550_2026_3002_MOESM1_ESM.pdf#page=5">' + tr2("Таблица 2", "Table 2") + ' ↗</a><a href="https://doi.org/10.5281/zenodo.23246274">Zenodo ↗</a>' : ""}
       ${c.data ? `<a href="${esc(c.data)}">CSV</a>` : ""}
     </div>
     <p>${tr2("Выполните команду из корня распакованного", "Run from the root of the extracted")} <a href="#downloads">${tr2("архива проекта", "project archive")} (ZIP)</a></p>
     <code>python3 scripts/claims.py ${c.id}</code>
     <div class="fact-links"><a href="${esc(c.calculation)}" download>${tr2("Скачать код", "Download code")}</a>
       <a href="research/claims.json" download>${tr2("Все данные", "All data")}</a>
       <a href="${data2}" download="${c.id}.json">↓ JSON · ${c.id}</a></div>
     ${c.related.length ? `<h3>${tr2("Сопоставить", "Compare")}</h3>${c.related.map((k) => ref(claims_default.find((r) => r.id === k))).join("")}` : ""}
    </details>
   </section>`;
    }
    function list(group) {
      const active = groups.find((g) => g[0] === group);
      const subset = claims_default.filter((c) => !active || c.chapter === group);
      return `<div class="heading"><small>1I · 3I / ${subset.length}</small><h1>${catalogue2}</h1>
     <p>${tr2("Раскройте карточку, чтобы сверить число с источником и повторить расчёт. Знаки < и > обозначают границы.", "Open a card to check the source and repeat the calculation. The symbols < and > mark bounds.").replace("<", "&lt;")}</p></div>
     <div class="fact-tabs">${[["", tr2("Все", "All"), "All"], ...groups].map(([key, ru, en]) => `<a href="#claims${key ? "/" + key : ""}" ${key === (active?.[0] || "") ? 'aria-current="page"' : ""}>${tr2(ru, en)}</a>`).join("")}</div>
     <div class="fact-grid">${subset.map((c) => card(c)).join("")}</div>
     <div class="actions"><a href="#read/evidence">${tr2("Как менялись выводы", "Source review")}</a>
      <a href="research/fulltext.csv" download>${tr2("Указатель текстов", "Full-text index")} · CSV</a>
      <a href="research/candidate-review.csv" download>${tr2("Кандидаты", "Candidate review")} · CSV</a>
      <a href="https://github.com/bormaxi8080/ouamuamua/blob/main/research/review.md">${tr2("Протокол", "Review log")}</a></div>`;
    }
    function single(id) {
      const c = claims_default.find((item) => item.id === id);
      if (!c) return "";
      return `<div class="fact-single"><a href="#claims">← ${catalogue2}</a><h1>${esc(c.quantity)}</h1>${card(c, true)}</div>`;
    }
    function refs(id, chapter2 = false) {
      const subset = claims_default.filter((c) => chapter2 ? c.chapter === id : c.source === id);
      if (!subset.length) return "";
      return `<div class="references"><h2>${name}</h2>${subset.map(ref).join("")}<a href="#claims">${catalogue2} ↗</a></div>`;
    }
    function changes(id, graph2 = false) {
      const relevant = relations_default.filter((r) => r.source === id || r.target === id);
      if (!graph2 && !relevant.length) return "";
      const items = graph2 ? [...relevant, ...relations_default.filter((r) => !relevant.includes(r))] : relevant;
      return `<details class="history"><summary>${tr2("Поправки, версии и пересчёты", "Corrections, versions and reanalyses")} · ${items.length}</summary>
     <p class="muted">${tr2("Эти связи показаны отдельно и не увеличивают счётчик цитирований.", "These links are separate from the citation count.")}</p>
     ${items.map((r) => `<div class="revision"><small>${label(relationsKey[r.kind])}</small>
      <a href="#paper/${r.source}">${r.source}</a>${r.target ? ` → <a href="#paper/${r.target}">${r.target}</a>` : ""}
      <p>${esc(r[lang2])}</p>
      <div class="fact-links"><a href="${esc(r.url)}">${tr2("Сверить источник", "Check source")} ↗</a>
      ${[r.first, r.second].map((key) => key ? `<a href="#claim/${key}">${esc(claims_default.find((c) => c.id === key)[lang2].title)}</a>` : "").join("")}</div></div>`).join("")}
    </details>`;
    }
    return { list, single, refs, changes };
  }

  // src/support.json
  var support_default = {
    url: "https://buymeacoffee.com/osintech",
    ru: {
      title: "Поддержать проект",
      about: "Атлас открыт для всех. Ваша поддержка помогает нам проверять новые публикации, пополнять архив наблюдений и переводить главы на английский.",
      downloads: "Книги на русском и английском можно скачать бесплатно. Если атлас вам пригодился, вы можете поддержать работу над следующим изданием.",
      tab: "откроется в новой вкладке"
    },
    en: {
      title: "Support the project",
      about: "The atlas is free for everyone. Your support helps us review new papers, expand the observation archive and translate chapters into English.",
      downloads: "Both editions are free. If you found the atlas useful, you can support work on the next edition.",
      tab: "opens in a new tab"
    }
  };

  // src/support.js
  function supportLink(lang2, compact = false) {
    const { title: title2, tab } = support_default[lang2];
    const label = compact ? title2 : "Buy Me a Coffee";
    return `<a class="coffee" href="${support_default.url}" target="_blank" rel="noopener noreferrer"
    aria-label="${compact ? title2 + " · Buy Me a Coffee" : "Buy Me a Coffee · " + title2} (${tab})">
    <img src="web/cup.svg" width="21" height="21" alt="">${label}<span aria-hidden="true">↗</span></a>`;
  }
  function supportPanel(lang2, page) {
    const copy = support_default[lang2];
    return `<section class="support" aria-labelledby="support-title">
    <div><h2 id="support-title">${copy.title}</h2><p>${copy[page]}</p></div>
    ${supportLink(lang2)}
  </section>`;
  }

  // src/app.ts
  var $ = (id) => document.getElementById(id);
  var main = $("main");
  var dialog = $("dialog");
  var repo3 = "https://github.com/bormaxi8080/ouamuamua";
  var escape = (value2) => String(value2 ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function store(key, value2) {
    try {
      if (value2 !== void 0) localStorage.setItem("1i." + key, value2);
      return localStorage.getItem("1i." + key);
    } catch {
      return null;
    }
  }
  var lang = store("lang") === "en" ? "en" : "ru";
  var tr = (ru, en) => lang === "ru" ? ru : en;
  var facts = () => evidence(lang, escape);
  var docs = collection.articles;
  var all = Object.values(docs);
  var papers = archive.sources;
  var groups2 = {
    observe: ["Наблюдения", "Observations"],
    theory: ["Динамика и гипотезы", "Dynamics and hypotheses"],
    objects: ["Другие объекты", "Other visitors"],
    labs: ["Методика расчётов", "Methods"],
    reference: ["Справочник", "Reference"],
    models: ["12 объяснений и проверок", "12 explanations and tests"]
  };
  var experiments = {
    flyby: ["Три пролёта", "Three flybys", "Траектории и восемь планет", "Trajectories and eight planets"],
    matrix: ["Матрица гипотез", "Evidence matrix", "Сопоставьте 12 объяснений", "Compare 12 explanations"],
    spin: ["Форма и блеск", "Shape and brightness", "Пять моделей вращения", "Five spinning meshes"],
    galaxy: ["Звёздные сближения", "Stellar encounters", "29 звёзд Gaia DR2", "29 Gaia DR2 stars"],
    mission: ["Перехват 1I", "Intercepting 1I", "8 938 вариантов перелёта", "8,938 direct transfers"]
  };
  var icons = {
    search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    moon: '<path d="M21 14a9 9 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z"/>',
    next: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    up: '<path d="M5 19 19 5M6 5h13v13"/>',
    book: '<path d="M4 4q4-2 8 1 4-3 8-1v16q-4-2-8 1-4-3-8-1ZM12 5v16"/>',
    bookmark: '<path d="M5 3h14v18l-7-5-7 5Z"/>',
    orbit: '<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="3.5" transform="rotate(-35 12 12)"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M5 5l14 14M5 19 19 5"/>'
  };
  var icon = (id) => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[id]}</svg>`;
  var tool = (id, label, pic = id) => `<button id="${id}" aria-label="${label}" title="${label}" class="tool">${icon(pic)}</button>`;
  var link = (url, label, style = "") => `<a href="${escape(url)}" class="${style}">${label}</a>`;
  var chapter = (id, label, style = "") => link("#read/" + id, label || escape(docs[id][lang].title), style);
  var exp = (id) => `lab/${id}${lang === "en" ? "-en" : ""}.html`;
  var title = (key, label, lead = "") => `<div class="heading"><small>${key}</small><h1>${label}</h1>${lead ? "<p>" + lead + "</p>" : ""}</div>`;
  var row = (url, name, extra = "") => link(url, `<span>${name}</span><span>${extra} ${icon("next")}</span>`, "row");
  var route = () => location.hash.slice(1) || "home";
  function navigation() {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = store("theme") || "night";
    const items = {
      objects: tr("Объекты", "Objects"),
      chapters: tr("Исследования", "Research"),
      lab: tr("Лаборатория", "Lab"),
      library: tr("Библиотека", "Library"),
      explore: tr("Ещё", "Explore")
    };
    const active = route().split("/")[0];
    const support = ["home", "top"].includes(active) ? `<div class="give"><span>${tr("Поддержать проект", "Support the project")}</span>${supportLink(lang)}</div>` : "";
    $("header").innerHTML = `<div class="wrap bar">
    <a class="brand" href="#home"><img alt="" src="web/orbit.svg">ʻOumuamua</a>
    <nav id="links">${Object.entries(items).map(([id, name]) => link("#" + id, name, active === id ? "on" : "")).join("")}</nav>
    <div class="tools">${tool("search", tr("Поиск", "Search") + " (/)")}
    ${tool("theme", tr("Сменить тему", "Toggle theme"), store("theme") === "light" ? "moon" : "sun")}
    <button id="lang">${tr("EN", "RU")}</button>${tool("menu", tr("Меню", "Menu"))}</div>${support}</div>`;
    $("menu").setAttribute("aria-controls", "links");
    $("menu").setAttribute("aria-expanded", "false");
    $("menu").onclick = () => {
      const state2 = $("links").classList.toggle("open");
      $("menu").setAttribute("aria-expanded", String(state2));
      if (state2) $("links").querySelector("a")?.focus();
    };
    $("theme").onclick = () => {
      store("theme", store("theme") === "light" ? "night" : "light");
      navigation();
    };
    $("lang").onclick = () => {
      lang = lang === "ru" ? "en" : "ru";
      store("lang", lang);
      render();
    };
    $("search").onclick = search;
    $("footer").innerHTML = `<span>ʻOumuamua · v${archive.version}</span>${link("#explore", tr("Разделы", "Explore"))}${link("#about", tr("О проекте", "About"))}${link(repo3 + "/blob/main/RIGHTS.md", "CC BY 4.0 · MIT")}${link(repo3 + "/blob/main/CHANGELOG.md", "Changelog")}${link(repo3, "GitHub " + icon("up"))}${supportLink(lang, true)}`;
    document.querySelector(".skip").textContent = tr("К содержанию", "Skip to content");
  }
  function home() {
    const metric = (value2, unit, label) => `<div><small>${label}</small><b>${value2} <i>${unit}</i></b></div>`;
    return `<section class="hero"><div class="scene"></div>
 <div class="wrap">
 <div class="copy"><small class="eyebrow">1I / 2017 U1 <em></em> ${tr("Межзвёздный объект", "Interstellar object")}</small>
 <h1>ʻOumuamua</h1>
 <p>${tr("Первый межзвёздный объект, замеченный в Солнечной системе. Что удалось узнать по одной движущейся точке?", "The first interstellar visitor spotted in our Solar System. What can we learn from a single moving point of light?")}</p>
 <div class="actions">${link("#lab/flyby", icon("orbit") + tr("Изучить пролёт", "Explore the flyby"), "primary")}${chapter("discovery", tr("Как его открыли", "The discovery") + icon("next"), "secondary")}</div></div>
 <a class="credit" href="https://www.eso.org/public/images/eso1737a/">${tr("Реконструкция", "Artist’s impression")} · ESO/M. Kornmesser ${icon("up")}</a>
 </div></section>
 <div class="wrap metrics">
 ${metric(tr("19 окт 2017", "19 Oct 2017"), "", tr("Дата открытия", "Discovery"))}
 ${metric(tr("0,256", "0.256"), tr("а.е.", "au"), tr("Перигелий", "Perihelion"))}
 ${metric(tr("24,2", "24.2"), tr("млн км", "million km"), tr("Сближение с Землёй", "Earth approach"))}
 ${metric(tr("1,201", "1.201"), "", tr("Эксцентриситет", "Eccentricity"))}</div>
 <div class="wrap lower"><div class="line"><h2>${tr("Межзвёздные гости", "Interstellar visitors")}</h2>${link("#compare", tr("Сравнительный атлас", "Comparison atlas") + icon("next"))}</div>
 ${objects2()}
 <div class="actions shortcuts">${link("#compare/validation/lebedev", tr("Тетраэдры 2I", "2I tetrahedra") + icon("next"))}${link("#compare/validation/strips", tr("Два луча 2I", "2I beam pair") + icon("next"))}${link("#compare/validation/radii", tr("Пыль Борисова", "Borisov dust") + icon("next"))}${link("#compare/validation/uvfield", tr("Поля SWAN", "SWAN fields") + icon("next"))}${link("#compare/validation/ethane", tr("Метан и этан", "Methane and ethane") + icon("next"))}${link("#compare/validation/crossvisit", tr("Визиты NIRSpec", "NIRSpec visits") + icon("next"))}${link("#compare/validation/footprint", tr("Общее поле MIRI", "Shared MIRI field") + icon("next"))}${link("#compare/validation", tr("Проверка моделей", "Model validation") + icon("next"))}${link("#compare/systematics", tr("Систематические ошибки", "Systematic errors") + icon("next"))}${link("#compare/repeat", tr("Погрешности", "Uncertainties") + icon("next"))}${link("#compare/calibration", tr("Калибровка", "Calibration") + icon("next"))}${link("#compare/retrieval", tr("Физика комы", "Coma physics") + icon("next"))}${link("#compare/reduction", tr("Повторный анализ данных", "Reanalyse observations") + icon("next"))}${link("#physics", tr("Физические модели", "Physical models") + icon("next"))}${link("#observations", tr("Шкала наблюдений", "Observation timeline") + icon("next"))}${link("#claims", tr("Проверка чисел", "Evidence explorer") + icon("next"))}${link("#gallery", tr("Галерея", "Gallery") + icon("next"))}${link("#graph", tr("Граф цитирования", "Citation graph") + icon("next"))}${link("#faq", tr("Вопросы и заблуждения", "Questions and misconceptions") + icon("next"))}${link("#downloads", tr("PDF и EPUB", "PDF and EPUB") + icon("next"))}</div>
 ${motionPanel()}
 <div class="line"><h2>${tr("С чего начать", "Where to start")}</h2>${link("#chapters", tr("Все главы", "All chapters") + icon("next"))}</div>
 ${["evidence", "acceleration", "hypotheses", "origins", "mission"].map((id) => row("#read/" + id, escape(docs[id][lang].title))).join("")}</div>`;
  }
  function objects2() {
    return '<div class="grid">' + [
      ["discovery", "1I", "ʻOumuamua", "2017", "eso1737b", "ESO/K. Meech et al."],
      ["borisov", "2I", "Borisov", "2019", "heic1918a", "NASA, ESA, D. Jewitt (UCLA)"],
      ["atlas", "3I", "ATLAS", "2025", "heic2509a", "NASA, ESA, D. Jewitt, J. DePasquale"]
    ].map(([id, num2, name, year, img, credit]) => chapter(id, `<img src="img/${img}.jpg" alt="${name} · ${credit}"><div><small>${num2} / ${year}</small><h3>${name} ${icon("next")}</h3><span>${credit}</span></div>`, "card")).join("") + "</div>";
  }
  function readingMode() {
    const advanced = store("depth") === "advanced";
    const ids = advanced ? ["refit", "robustness", "gmos", "backtrack", "mission"] : ["discovery", "orbit", "physical-properties", "hypotheses", "comparison"];
    return `<div class="actions"><button id="startMode" aria-pressed="${!advanced}">${tr("Для знакомства", "Getting started")}</button><button id="deepMode" aria-pressed="${advanced}">${tr("Методы и расчёты", "Methods and analysis")}</button></div>
 <div class="path">${ids.map((id, i) => row("#read/" + id, i + 1 + " · " + escape(docs[id][lang].title))).join("")}</div>`;
  }
  function index() {
    return title("01 — " + all.length, tr("Исследования", "Research")) + readingMode() + Object.entries(groups2).map(([g, labels2]) => `<h2>${tr(...labels2)}</h2>${all.filter((d) => d.group === g).map((d) => row("#read/" + d.id, escape(d[lang].title))).join("")}`).join("");
  }
  function read(c) {
    if (!c?.[lang]) return missing();
    const doc = c[lang];
    const siblings = all.filter((d) => d.group === c.group);
    const n2 = siblings.indexOf(c);
    return `<article><div class="crumb">${link("#chapters", tr("Исследования", "Research"))} / ${tr(...groups2[c.group])}</div>
 <h1>${escape(doc.title)}</h1>${saveButton("read/" + c.id)}${purify_default.sanitize(doc.html)}${facts().refs(c.id, true)}
 <div class="actions">${chapter(siblings[(n2 + 1) % siblings.length].id, void 0, "secondary")}</div></article>`;
  }
  function laboratory(id) {
    if (!Object.hasOwn(experiments, id)) return title("1I", tr("Лаборатория", "Laboratory")) + row("#physics", tr("Сравнение физических моделей", "Compare physical models"), tr("Четыре опыта", "Four tests")) + row("#stations", tr("Обсерватории", "Observatories"), "MPC") + Object.entries(experiments).map(([key, [a2, b2, c, d]]) => row("#lab/" + key, tr(a2, b2), tr(c, d))).join("");
    const [a, b] = experiments[id];
    const table = { galaxy: "galaxy/encounters", mission: "mission/transfers", spin: "photometry/bannister", flyby: "flyby/events" };
    const data2 = table[id] ? link("data/" + table[id] + ".csv", tr("Таблица CSV", "CSV table"), "secondary") : "";
    return `<div class="line"><h2>${tr(a, b)}</h2>${link(exp(id), tr("На весь экран", "Full screen") + icon("up"))}</div>
 <iframe id="experiment" title="${tr(a, b)}" src="${exp(id)}"></iframe>
 <div class="actions">${chapter(id === "galaxy" ? "backtrack" : id, tr("Методика и данные", "Method and data"), "primary")}${data2}${link("#lab", tr("Все модели", "All models"), "secondary")}</div>`;
  }
  var meta = collection.meta;
  var names = (p) => (meta[p.id]?.authors || []).map((a) => a.literal || [a.given, a.family].filter(Boolean).join(" "));
  var fold = (s) => s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036fʻʽʼ’‘']/g, "").replace(/ё/g, "е");
  var match = (hay, s) => fold(s).trim().split(/\s+/).every((v) => hay.includes(v));
  var clean = (s) => new DOMParser().parseFromString(s, "text/html").body.textContent || "";
  var contents = Object.fromEntries(all.map((c) => [c.id, fold(c.ru.title + " " + c.en.title + " " + clean(c.ru.html + c.en.html))]));
  var corpus = Object.fromEntries(papers.map((p) => [p.id, fold([...Object.values(p), ...names(p), ...(meta[p.id]?.authors || []).map((a) => a.ORCID || "")].join(" "))]));
  var topics = {
    "3I · траектория и активность": "3I · Orbit and activity",
    "2I · ядро и морфология": "2I · Nucleus and morphology",
    "3I · химия": "3I · Chemistry",
    "2I · спектры и летучие вещества": "2I · Spectra and volatiles",
    "Эволюция формы": "Shape evolution",
    "Миссии": "Missions",
    "Родительские системы": "Parent systems",
    "Ускорение": "Acceleration",
    "Данные": "Data",
    "Кинематический возраст": "Kinematic age",
    "Контекст": "Context",
    "Фотометрия 1I": "1I photometry",
    "Хронология": "Timeline",
    "Водород": "Hydrogen",
    "Льды": "Ices",
    "Форма": "Shape",
    "Происхождение": "Origins",
    "Сравнение": "Comparison",
    "Динамика и проверка гипотез": "Dynamics and tests",
    "Отбор и численность": "Selection and populations",
    "Иллюстрации": "Illustrations",
    "Обзор": "Review",
    "Давление света": "Radiation pressure",
    "Техносигнатуры": "Technosignatures",
    "Аналоги": "Analogues",
    "Медиа": "Media",
    "Поверхность": "Surface",
    "Состав": "Composition",
    "Обзоры неба": "Surveys",
    "Поиск сигналов": "Signal searches"
  };
  var topic = (s) => tr(s, topics[s] || s);
  var saved = new Set((store("saved") || "").split(",").filter(Boolean));
  function saveButton(id) {
    return `<button class="pin" data-save="${id}" aria-pressed="${saved.has(id)}">${icon("bookmark")} ${saved.has(id) ? tr("В закладках", "Saved") : tr("Сохранить", "Save")}</button>`;
  }
  function bookmarks() {
    const entries2 = [...saved].map((url) => {
      const [type, id] = url.split("/");
      const name = type === "paper" ? papers.find((p) => p.id === id)?.["label_" + lang] : docs[url.slice(5)]?.[lang]?.title;
      return name ? row("#" + url, escape(name)) : "";
    }).join("");
    return title(tr("На этом устройстве", "On this device"), tr("Закладки", "Bookmarks")) + (entries2 || tr("Откройте главу или публикацию и нажмите «Сохранить».", "Open a chapter or paper and choose Save."));
  }
  function paper(id) {
    const r = papers.find((p) => p.id === id);
    if (!r) return missing();
    const citedBy = papers.filter((p) => meta[p.id]?.cites.includes(id));
    const cites = meta[id]?.cites || [];
    const labels2 = names(r);
    const refs = (list) => list.map((k) => link("#paper/" + k, k, "chip")).join(" ");
    return `<article>${link("#library", tr("← Библиотека", "← Library"))}
 ${title(r.id + " · " + escape(r.year) + " · " + escape(topic(r.topic_ru)), escape(r["label_" + lang]))}
 ${labels2.length ? "<details open><summary>" + tr("Авторы", "Authors") + " (" + labels2.length + ')</summary><div class="names">' + labels2.map((a, i) => {
      const orcid = meta[id].authors[i].ORCID;
      return link("#library/author/" + encodeURIComponent(a), escape(a)) + (orcid?.startsWith("https://orcid.org/") ? " " + link(orcid, "ORCID", "idlink") : "");
    }).join(" · ") + "</div></details>" : ""}
 <p>${escape(r.venue_crossref)} ${r.doi ? " · DOI " + escape(r.doi) : ""}</p><p>${escape(tr(r.use_ru, r.note_en))}</p>
 ${id === "C43" ? link("https://doi.org/10.1038/s41550-021-01367-3", tr("Поправка об аффилиации", "Author affiliation correction")) : ""}
 ${id === "O06" ? link("#paper/H18", tr("Пересмотр предела CO в H18", "Revised CO conversion in H18")) : ""}
 ${id === "H18" ? chapter("physical-properties", tr("Проверка импульса", "Momentum test")) : ""}
 ${id === "C86" ? chapter("atlas", tr("Версии оценки D/H", "Compare D/H versions")) : ""}
 <div class="actions">${link(r.url, tr("Источник", "Source") + icon("up"), "primary")}${r.additional_url ? link(r.additional_url, tr("Открытая версия", "Open version"), "secondary") : ""}${saveButton("paper/" + id)}</div>
 ${facts().refs(id)}${facts().changes(id)}
 ${meta[id] ? `<h2>${tr("Связи в каталоге", "Within this catalogue")}</h2><p>${tr("Ссылается на", "References")} · ${cites.length}</p>${refs(cites)}
 <p>${tr("Цитируют", "Cited by")} · ${citedBy.length}</p>${refs(citedBy.map((p) => p.id))}
 <p>${link("#graph/" + id, tr("Открыть граф", "Show graph"))}</p><p class="muted">${tr("Только связи DOI из Crossref внутри этой подборки.", "Only Crossref DOI matches within this collection.")}</p>` : ""}</article>`;
  }
  var selectors = ["year", "topic_ru", "object", "author"];
  var state = { year: "", object: "", author: "", topic_ru: "", filter: "" };
  function filterField(key, label, values) {
    return `<label>${label}<select id="${key}"><option value="">${tr("Все", "All")}</option>${values.map((v) => `<option value="${escape(v)}">${escape(key === "topic_ru" ? topic(v) : v)}</option>`).join("")}</select></label>`;
  }
  function library() {
    const distinct = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, lang));
    return title(papers.length + " · " + tr("Источников", "Records"), tr("Библиотека", "Library")) + `
 <div class="actions">${link("#claims", tr("Проверка чисел", "Evidence explorer"))} ${link("#graph", "↗ " + tr("Граф цитирования", "Citation graph"))} ${link("#authors", tr("Авторы", "Authors"))} ${link("#bookmarks", icon("bookmark") + tr("Закладки", "Saved"), "secondary")}
 ${link("research/library.bib", "BibTeX")} ${link("research/library.ris", "RIS")} ${link("research/library.csl.json", "CSL JSON")}</div>
 <div class="filters"><input id="filter" type="search" aria-label="${tr("Поиск работ", "Find works")}" placeholder="${tr("Название, аннотация, DOI, автор…", "Title, annotation, DOI, author…")}">
 ${filterField("object", tr("Объект", "Visitor"), ["1I", "2I", "3I"])}
 ${filterField("year", tr("Год", "Year"), distinct(papers.map((r) => r.year)).reverse())}
 ${filterField("topic_ru", tr("Тема или гипотеза", "Topic or hypothesis"), distinct(papers.map((r) => r.topic_ru)))}
 ${filterField("author", tr("Автор", "Author"), distinct(papers.flatMap(names)))}</div>
 <div class="line results"><span id="total" role="status"></span><div><button id="reset">${tr("Сбросить", "Reset")}</button> <button id="csv">↓ CSV</button> <button id="json">↓ JSON</button></div></div>
 <div id="papers"></div>`;
  }
  function catalogue() {
    if (route().startsWith("library/author/")) {
      try {
        state.author = decodeURIComponent(route().slice(15));
      } catch {
        state.author = "";
      }
      for (const key of ["filter", "topic_ru", "year", "object"]) state[key] = "";
    }
    let filtered = [];
    const draw = () => {
      filtered = papers.filter((p) => {
        if (!match(corpus[p.id] + " " + fold(topic(p.topic_ru)), state.filter)) return false;
        if (state.year && state.year !== p.year || state.topic_ru && state.topic_ru !== p.topic_ru) return false;
        if (state.author && !names(p).includes(state.author)) return false;
        const text2 = fold([p.label_en, p.label_ru, p.topic_ru].join(" "));
        return !state.object || {
          "1I": /oumuamua|\b1i\b|2017 u1/.test(text2),
          "2I": /borisov|\b2i\b/.test(text2),
          "3I": /\b3i\b|2025 n1/.test(text2)
        }[state.object];
      });
      $("total").textContent = tr("Найдено", "Results") + " · " + filtered.length + " / " + papers.length;
      $("papers").innerHTML = filtered.map((p) => row("#paper/" + p.id, `<small>${p.id} · ${escape(p.year)} · ${escape(topic(p.topic_ru))}</small>${escape(p["label_" + lang])}`)).join("") || tr("Измените запрос или сбросьте фильтры.", "Change the query or reset filters.");
      for (const id of ["csv", "json"]) $(id).disabled = !filtered.length;
    };
    const init = () => {
      for (const key of [...selectors, "filter"]) {
        const el = $(key);
        el.value = state[key];
        el.oninput = () => {
          state[key] = el.value;
          draw();
        };
      }
      draw();
    };
    $("reset").onclick = () => {
      for (const key in state) state[key] = "";
      init();
    };
    for (const type of ["csv", "json"]) $(type).onclick = () => {
      const data2 = filtered.map((p) => ({ ...p, authors: names(p).join(" | ") }));
      const csv = (s) => '"' + s.replace(/^(\s*[=+\-@])/, "'$1").replaceAll('"', '""') + '"';
      const body = type === "json" ? JSON.stringify(data2, null, 2) : "\uFEFF" + [Object.keys(data2[0]), ...data2.map((r) => Object.values(r))].map((row2) => row2.map(csv).join(",")).join("\r\n");
      const a = document.createElement("a");
      a.download = "oumuamua-" + archive.version + "." + type;
      a.href = URL.createObjectURL(new Blob([body], { type: type === "csv" ? "text/csv;charset=utf-8" : "application/json" }));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
    };
    init();
  }
  var claimIndex = claims_default.map((c) => fold([
    c.id,
    c.source,
    c.version,
    c.object,
    c.quantity,
    c.value,
    String(c.value).replace(".", ","),
    c.unit,
    c.instrument,
    c.ru.title,
    c.en.title,
    c.ru.note,
    c.en.note
  ].join(" ")));
  function search() {
    dialog.innerHTML = `<div class="line"><h2 id="dialogTitle">${tr("Поиск", "Search")}</h2>${tool("close", tr("Закрыть", "Close"))}</div>
 <input id="query" type="search" autofocus placeholder="Gaia, 2I, Hubble…" aria-labelledby="dialogTitle"><div id="hits"></div>`;
    $("close").onclick = () => dialog.close();
    const q = $("query");
    q.oninput = () => {
      const v = q.value.trim();
      const hits = all.filter((c) => match(contents[c.id], v)).sort((a, b) => Number(match(fold(b[lang].title), v)) - Number(match(fold(a[lang].title), v)));
      const found = papers.filter((p) => match(corpus[p.id], v));
      const numbers = claims_default.filter((_, i) => match(claimIndex[i], v));
      $("hits").innerHTML = `<small>${tr("Главы", "Chapters")} · ${hits.length}</small>${hits.map((c) => row("#read/" + c.id, escape(c[lang].title))).join("")}
     <small>${tr("Проверка чисел", "Evidence explorer")} · ${numbers.length}</small>${numbers.map((c) => row("#claim/" + c.id, escape(c[lang].title), c.source)).join("")}
     <small>${tr("Библиотека", "Library")} · ${found.length}</small>${found.map((p) => row("#paper/" + p.id, escape(p.label_en), p.id)).join("")}`;
    };
    q.dispatchEvent(new Event("input"));
    dialog.showModal();
  }
  function downloads() {
    const books = ["ru", "en"].map((code) => "<h2>" + (code === "ru" ? "Русский" : "English") + "</h2>" + row("output/pdf/oumuamua-" + code + ".pdf", tr("Для печати", "Print edition"), "PDF") + row("output/pdf/oumuamua-" + code + ".epub", tr("Для электронной книги", "Reflowable edition"), "EPUB")).join("");
    return title("v" + archive.version, tr("Книги и данные", "Books and data"), tr("В каждом издании 35 глав и карточек. При первом посещении дождитесь сохранения файлов перед отключением сети.", "35 chapters and cards per edition. Wait for the offline files to finish downloading before disconnecting.")) + '<p role="status" id="offline"></p>' + books + supportPanel(lang, "downloads") + "<h2>" + tr("Материалы", "Resources") + "</h2>" + row(repo3 + "/archive/refs/tags/v" + archive.version + ".zip", tr("Полный репозиторий", "Complete source archive"), "ZIP") + row("#compare/validation/strips", tr("Два луча кометы", "Comet beam pair"), "2I · VLT") + row("#compare/validation/throughput", tr("Стандарты FORS2", "FORS2 standards"), "2I · VLT") + row("#compare/validation/aperture", tr("Апертура кометы", "Comet aperture"), "2I · VLT") + row("#compare/validation/skyboxes", tr("Выбор фона", "Sky selection"), "2I · VLT") + row("#compare/validation/lebedev", tr("Углы тетраэдра", "Tetrahedron angles"), "2I · V/R") + row("#compare/validation/tetra-runs", tr("Методы усреднения", "Orientation averages"), "2I · V/R") + row("#compare/validation/tetra-sizes", tr("Радиусы до шага 2,5 нм", "Radii down to 2.5 nm spacing"), "2I · V/R") + row("#compare/validation/tetra-area", tr("Доля тетраэдров", "Tetrahedron area fraction"), "2I · V/R") + row("#compare/validation/radii", tr("Радиусы пыли", "Dust radii"), "2I · VLT") + row("#compare/validation/scrambles", tr("Восемь серий", "Eight runs"), "2I · VLT") + row("#compare/validation/axis", tr("Ось цепочки", "Chain axis"), "2I · VLT") + row("#compare/validation/fractions", tr("Доли в V и R", "Fractions in V and R"), "2I · VLT") + row("#compare/validation/fors2", tr("Отклик FORS2", "FORS2 response"), "2I · VLT") + row("#compare/validation/wavelengths", tr("Сетка длин волн", "Wavelength grid"), "2I · VLT") + row("#compare/validation/orientations", tr("Ориентации частиц", "Particle orientations"), "2I · VLT") + row("#compare/validation/admixture", tr("Доля агрегатов", "Aggregate fraction"), "2I · VLT") + row("#compare/validation/lyalpha", tr("Вода и шкала Lyα", "Water and the Lyα scale"), "3I · SOHO/SWAN") + row("#compare/validation/methane17", tr("Метан и доля дейтерия", "Deuterium in methane"), "3I · CH₃D") + row("#compare/validation/crossvisit", tr("От визита к визиту", "Between visits"), "3I · JWST NIRSpec") + row("#compare/validation/footprint", tr("Общее поле MIRI", "Shared MIRI field"), "3I · 6.391 μm") + row("#compare/validation", tr("Проверка моделей", "Model validation"), "G235H · G395H · SWAN · MIRI · FORS2") + row("#compare/systematics", tr("Систематические ошибки", "Systematic errors"), "NIRSpec · SWAN · MIRI · VLT") + row("#compare/repeat", tr("Погрешности", "Uncertainties"), "JWST · TD-1 · LYRA · VLT") + row("#compare/calibration", tr("Калибровка", "Calibration"), "JWST · SWAN · VLT") + row("#compare/retrieval", tr("Физика комы", "Coma physics"), "3I / ATLAS · 2I / Borisov") + row("#compare/reduction", tr("Повторный анализ наблюдений", "Reanalyse observations"), "JWST · SWAN · ALMA · VLT") + row("#compare/chemistry", tr("Сравнительный атлас", "Comparison atlas"), "CSV · JSON") + row("#physics", tr("Сравнение физических моделей", "Compare physical models"), "CSV · JSON") + row("data/physics/recoil.csv", tr("Проверка отдачи газа", "Gas recoil scenarios"), "CSV") + row("#observations", tr("Архивная фотометрия", "Archive photometry"), "WHT · Gemini · HST") + row("research/claims.json", tr("Реестр чисел", "Numerical claims"), "JSON") + row("research/relations.json", tr("Версии и поправки", "Versions and corrections"), "JSON") + row("research/fulltext.csv", tr("Указатель текстов", "Full-text index"), "CSV") + row("research/candidate-review.csv", tr("Проверка кандидатов", "Candidate review"), "CSV") + row("research/doi-status.csv", "OpenAlex", "CSV") + row("research/crossref-status.csv", "Crossref", "CSV") + row("output/pdf/SHA256SUMS", tr("Контрольные суммы книг", "Book checksums"), "SHA-256") + row("research/sources.csv", tr("Каталог", "Catalogue"), "CSV") + row("research/library.csl.json", "CSL JSON") + row("research/library.bib", "BibTeX") + row("research/library.ris", "RIS");
  }
  var cached = false;
  function cacheStatus() {
    if (!$("offline")) return;
    $("offline").textContent = location.protocol === "file:" ? tr("Архив открыт локально.", "Reading the extracted archive.") : cached ? tr("Книги, главы и модели доступны без сети. Внешние источники требуют подключения.", "Books, chapters and models are available offline. External references require a connection.") : tr("Автономная копия ещё не подтверждена. Для ручной установки доступен ZIP.", "Offline storage is unconfirmed. A ZIP is available for manual use.");
  }
  function about() {
    return title("v" + archive.version, tr("О проекте", "About the project"), tr("Открытый атлас наблюдений, гипотез и воспроизводимых расчётов.", "An open atlas of observations, competing explanations and reproducible calculations.")) + row("explorer.html", tr("Путеводитель и эфемериды", "Guide and ephemeris")) + row(repo3 + "/blob/main/analysis/README.md", tr("Воспроизведение расчётов", "Reproduction guide")) + row(repo3 + "/blob/main/img/CREDITS.md", tr("Авторы изображений", "Image credits")) + row(repo3 + "/blob/main/RIGHTS.md", tr("Лицензии", "Licences")) + row(repo3 + "/blob/main/research/portal-dependencies.md", tr("Зависимости сайта и проверка сборки", "Site dependencies and build checks")) + row("web/dependencies.json", tr("Состав сборки и контрольные суммы", "Build inventory and checksums"), "JSON") + row(repo3 + "/blob/main/research/roadmap.md", tr("План развития", "Research roadmap (Russian)")) + row(repo3 + "/blob/main/TODO.md", "TODO") + row(repo3, "GitHub") + supportPanel(lang, "about");
  }
  function explore() {
    return title("ʻOumuamua", tr("Все разделы", "Explore the archive")) + [
      ["compare", "Сравнительный атлас", "Comparison atlas"],
      ["physics", "Физические модели", "Physical models"],
      ["observations", "Шкала наблюдений", "Observation timeline"],
      ["claims", "Проверка чисел", "Evidence explorer"],
      ["read/evidence", "Проверка источников", "Source review"],
      ["timeline", "Хронология наблюдений", "Timeline"],
      ["gallery", "Снимки и реконструкции", "Image gallery"],
      ["graph", "Граф цитирования", "Citation graph"],
      ["authors", "Каталог исследователей", "Researcher index"],
      ["stations", "Обсерватории и измерения", "Observatories and measurements"],
      ["read/glossary", "Словарь", "Glossary"],
      ["faq", "Вопросы и заблуждения", "Questions and misconceptions"],
      ["downloads", "Скачать книги и данные", "Download books and data"],
      ["bookmarks", "Закладки", "Bookmarks"],
      ["about", "О проекте", "About"]
    ].map(([id, a, b]) => row("#" + id, tr(a, b))).join("");
  }
  function motionPanel() {
    return `<div class="line"><h2>${tr("Пролёт 2017 года", "The 2017 flyby")}</h2>${link("#timeline", tr("Хронология", "Timeline") + icon("next"))}</div>
 <section class="motion"><canvas id="track" width="840" height="440" aria-label="${tr("Проекция на эклиптику", "Ecliptic projection")}"></canvas><div>
 <small>JPL Horizons · TDB</small><h3 id="stamp"></h3><p id="distance"></p>
 <input id="day" type="range" aria-label="${tr("Дата", "Date")}" min="0" max="360" value="216">
 <div class="actions"><button id="move">${tr("Пуск", "Play")}</button>${link("#lab/flyby", tr("3D-модель", "3D model") + icon("up"))}<a href="img/1i-flyby.gif" download>${tr("Скачать GIF", "Download GIF")}</a></div>
 </div></section>`;
  }
  function animateOrbit() {
    const c = $("track"), ctx = c.getContext("2d");
    const [iso2, earth] = collection.positions;
    const day2 = $("day");
    const extent = (j) => Math.max(...iso2.concat(earth).map((v) => Math.abs(v[j])));
    const scale = Math.min(372 / extent(0), 177 / extent(1));
    const xy = ([x, y]) => [c.width / 2 + scale * x, c.height / 2 - scale * y];
    const draw = () => {
      const i = Number(day2.value);
      ctx.clearRect(0, 0, c.width, c.height);
      const point = (v, color, name) => {
        const [x, y] = xy(v);
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.font = "23px system-ui";
        ctx.textAlign = x > 735 ? "right" : "left";
        ctx.fillText(name, x + (x > 735 ? -13 : 13), y - 12);
      };
      for (const [n2, set] of [iso2, earth].entries()) {
        const col = n2 ? "#7abaff" : "#68e1ca";
        ctx.beginPath();
        set.forEach((v) => {
          const [x, y] = xy(v);
          ctx.lineTo(x, y);
        });
        ctx.strokeStyle = col + "90";
        ctx.lineWidth = 2;
        ctx.stroke();
        point(set[i], col, n2 ? tr("Земля", "Earth") : "1I");
      }
      point([0, 0], "#f4c176", tr("Солнце", "Sun"));
      $("stamp").textContent = new Date(Date.UTC(2017, 8, 9 + i - 180)).toLocaleDateString(lang, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
      $("distance").textContent = tr("От Земли", "From Earth") + " · " + Math.hypot(...iso2[i].map((v, j) => v - earth[i][j])).toFixed(3) + tr(" а.е.", " au");
    };
    let running = false, then = 0;
    const tick = (t) => {
      if (!running || !c.isConnected) return;
      if (t - then > 85) {
        then = t;
        day2.value = String((+day2.value + 1) % 361);
        draw();
      }
      requestAnimationFrame(tick);
    };
    $("move").onclick = () => {
      running = !running;
      $("move").textContent = running ? tr("Пауза", "Pause") : tr("Пуск", "Play");
      if (running) requestAnimationFrame(tick);
    };
    day2.oninput = draw;
    draw();
  }
  var dates = [
    ["2017-09-09", "1I", "Прохождение перигелия", "Perihelion", "orbit"],
    ["2017-10-14", "1I", "Архивный кадр Catalina", "Catalina precovery", "discovery"],
    ["2017-10-19", "1I", "Открытие Pan-STARRS1", "Pan-STARRS1 discovery", "discovery"],
    ["2017-10-25", "1I", "Классификация меняется после кадров VLT", "VLT images change the classification", "discovery"],
    ["2017-10-29", "1I", "Фотометрия Gemini North", "Gemini North photometry", "gmos"],
    ["2017-11-06", "1I", "Введено межзвёздное обозначение", "Interstellar designation introduced", "discovery"],
    ["2017-11-21", "1I", "Ограничение потока Spitzer", "Spitzer flux limit", "physical-properties"],
    ["2017-11-28", "1I", "Радиопоиск MWA", "MWA radio search", "technosignatures"],
    ["2019-08-30", "2I", "Геннадий Борисов открывает комету", "Gennady Borisov discovers a comet", "borisov"],
    ["2019-10-12", "2I", "Hubble снимает кому", "Hubble images the coma", "comparison"],
    ["2019-12-08", "2I", "Перигелий за орбитой Марса", "Perihelion beyond Mars", "borisov"],
    ["2019-12-15", "2I", "ALMA наблюдает CO и HCN", "ALMA observes CO and HCN", "comparison"],
    ["2019-12-28", "2I", "Минимальное расстояние до Земли", "Earth approach", "borisov"],
    ["2025-07-01", "3I", "Первое сообщение ATLAS", "First report from ATLAS", "atlas"],
    ["2025-07-21", "3I", "Наблюдения Hubble", "Hubble imaging", "atlas"],
    ["2025-08-06", "3I", "Первые спектры JWST в сравнении", "First JWST epoch in our comparison", "comparison"],
    ["2025-10-29", "3I", "Перигелий", "Perihelion", "atlas"],
    ["2025-12-19", "3I", "Сближение с Землёй", "Earth approach", "atlas"],
    ["2025-12-22", "3I", "Повторный спектр NIRSpec", "Second NIRSpec epoch", "comparison"]
  ];
  function timeline() {
    return title("2017 — 2025", tr("Хронология", "Timeline")) + row("#observations", tr("Шкала наблюдений 1I", "Observation timeline for 1I"), "WHT · Gemini · HST") + filterField("when", tr("Объект", "Visitor"), ["1I", "2I", "3I"]) + '<div id="events"></div>';
  }
  function timelineControls() {
    const select = $("when");
    const draw = () => {
      $("events").innerHTML = dates.filter((r) => !select.value || r[1] === select.value).map(([date, obj, a, b, id]) => row("#read/" + id, `<small>${obj} · ${date}</small>${tr(a, b)}`)).join("");
    };
    select.onchange = draw;
    draw();
  }
  var pictures = [
    ["img/eso1737b.jpg", "1I · VLT + Gemini South", "ESO/K. Meech et al.", "https://www.eso.org/public/images/eso1737b/"],
    ["img/heic1918a.jpg", "2I · Hubble", "NASA, ESA, D. Jewitt (UCLA)", "https://esahubble.org/images/heic1918a/"],
    ["img/heic2509a.jpg", "3I · Hubble", "NASA, ESA, D. Jewitt (UCLA), J. DePasquale (STScI)", "https://esahubble.org/images/heic2509a/"],
    ["img/eso1737a.jpg", "1I · ESO", "ESO/M. Kornmesser", "https://www.eso.org/public/images/eso1737a/"],
    ["docs/plots/gmos.svg", "Gemini North · GMOS", "Col-OSSOS · 2017", "#read/gmos"],
    ["docs/plots/fit.svg", "1I · A₁", "Micheli et al. · 2018", "#read/refit"],
    ["figures/orbit.svg", "1I · JPL Horizons", "JPL · 2017", "#read/orbit"],
    ["figures/photometry.svg", "1I · Gemini / WHT", "Bannister et al. · 2017", "#read/physical-properties"],
    ["docs/plots/encounters.svg", "Gaia · DR2", "ESA / DPAC", "#read/backtrack"]
  ];
  var kind = (i) => i < 3 ? tr("Наблюдение", "Observation") : i === 3 ? tr("Реконструкция", "Artist’s impression") : tr("Расчёт", "Analysis");
  function gallery() {
    return title("01 — 09", tr("Галерея", "Gallery"), tr("Выберите изображение для просмотра целиком и перехода к источнику.", "Select an image for the full view and source.")) + '<div class="grid">' + pictures.map(([file, name, credit], i) => `<button class="card" data-image="${i}"><img src="${file}" alt="${name}"><div><small>${kind(i)}</small><h3>${name}</h3><span>${credit}</span></div></button>`).join("") + "</div>";
  }
  function galleryControls() {
    for (const button of document.querySelectorAll("[data-image]")) button.onclick = () => {
      const i = Number(button.dataset.image);
      const [file, name, credit, url] = pictures[i];
      dialog.className = "wide";
      dialog.innerHTML = `<div class="line"><h2 id="dialogTitle">${name}</h2>${tool("close", tr("Закрыть", "Close"))}</div>
  <img src="${file}" alt="${name}"><p>${kind(i)} · ${credit} ${i < 4 ? link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0") : ""}</p>
  <div class="actions">${link(url, tr("Источник и описание", "Source and context"), "primary")}${link(file, tr("Оригинал", "Full size"))}</div>`;
      $("close").onclick = () => dialog.close();
      dialog.addEventListener("close", () => dialog.className = "", { once: true });
      dialog.showModal();
    };
  }
  function authors() {
    return title("Crossref · ORCID", tr("Исследователи", "Researchers"), tr("Авторы по написанию имени в каталоге. Тёзки и варианты написания требуют сверки.", "Names follow the metadata. Check spelling variants and homonyms before attributing work.")) + `<input id="authorq" type="search" aria-label="${tr("Имя", "Name")}" placeholder="Micheli, Jewitt…"><div id="people"></div>`;
  }
  function authorsList() {
    const index2 = /* @__PURE__ */ new Map();
    for (const p of papers) for (const s of new Set(names(p))) index2.set(s, (index2.get(s) || 0) + 1);
    const people = [...index2].sort(([a, n2], [b, m]) => m - n2 || a.localeCompare(b));
    const q = $("authorq");
    const draw = () => {
      $("people").innerHTML = people.filter(([a]) => match(fold(a), q.value)).map(([a, n2]) => row("#library/author/" + encodeURIComponent(a), escape(a), String(n2))).join("");
    };
    q.oninput = draw;
    draw();
  }
  function stations() {
    return title("MPC · 209", tr("Обсерватории", "Observatories"), tr("Принятые измерения и амплитуда ускорения при исключении каждой станции.", "Accepted observations and acceleration fitted after omitting each station.")) + `<div class="scroll" tabindex="0"><table><thead><tr><th>MPC</th><th>${tr("Площадка", "Site")}</th><th>N</th><th>A₁ ± σ (μm/s²)</th></tr></thead><tbody>${collection.stations.map((r) => `<tr><td>${r.code}</td><td>${escape(r.name)}</td><td>${r.count}</td><td>${(+r.a).toFixed(3)} ± ${(+r.error).toFixed(3)}</td></tr>`).join("")}</tbody></table></div>
 <div class="actions">${chapter("robustness", tr("Как считали", "Methods"))}${link("https://minorplanetcenter.net/iau/lists/ObsCodes.html", "MPC")}${link("data/fit/sensitivity.csv", "CSV")}</div>`;
  }
  function graph(id) {
    const root = Object.hasOwn(meta, id) ? id : "O05";
    const input2 = papers.filter((p) => meta[p.id]);
    return title("Crossref · " + input2.length + " DOI", tr("Граф цитирования", "Citation graph"), tr("Бирюзовые линии ведут к источникам выбранной работы. Золотые показывают, кто на неё ссылается. На схеме до 12 узлов с каждой стороны. Полные списки доступны в карточке.", "Teal links lead to references. Gold links show papers citing the selection. The graph shows up to 12 on each side. Open the record for all links.")) + `<select aria-label="DOI" id="focus">${input2.map((p) => `<option ${p.id === root ? "selected" : ""} value="${p.id}">${p.id} · ${escape(p.label_en)}</option>`).join("")}</select>${facts().changes(root, true)}<div id="network"></div>`;
  }
  function graphControls(id) {
    const field2 = $("focus");
    field2.onchange = () => location.hash = "graph/" + field2.value;
    const root = field2.value;
    const inbound = papers.filter((p) => meta[p.id]?.cites.includes(root)).map((p) => p.id);
    const outbound = meta[root].cites;
    let svg2 = "", cards = "";
    for (const [i, set] of [inbound, outbound].entries()) {
      const x = i ? 615 : 85, c = i ? "var(--mint)" : "var(--gold)";
      const list = set.slice(0, 12);
      for (const [j, k] of list.entries()) {
        const y = 270 + (j - (list.length - 1) / 2) * 43;
        svg2 += `<path d="M350 270 Q${i ? 521 : 179} 270 ${x} ${y}" stroke="${c}" fill="none" opacity=".72" stroke-width="2"/>`;
        cards += `<a href="#graph/${k}"><title>${escape(papers.find((p) => p.id === k).label_en)}</title><rect x="${x - 49}" y="${y - 17}" rx="8" width="98" height="34" stroke="${c}" fill="var(--panel)"/><text x="${x}" y="${y + 7}">${k}</text></a>`;
      }
    }
    $("network").innerHTML = `<div class="line"><span>${tr("Цитируют", "Cited by")} · ${inbound.length}</span><span>${tr("Источники", "References")} · ${outbound.length}</span></div>
 <svg role="group" aria-label="${root}" viewBox="0 0 700 540" text-anchor="middle">${svg2}${cards}<a href="#paper/${root}"><circle cx="350" cy="270" r="55" fill="var(--panel)" stroke="var(--ink)"/><text x="350" y="277">${root}</text></a></svg>
 ${row("#paper/" + root, escape(papers.find((r) => r.id === root).label_en))}
 <p class="muted">${tr("Учитываются только совпадения DOI в этой библиотеке. Число рёбер зависит от полноты метаданных.", "Only DOI matches within this library are counted. Counts depend on metadata coverage.")}</p>${link("research/citations.dot", "Graphviz · DOT")}`;
  }
  function faq() {
    const qa = [
      ["Есть ли фотография поверхности?", "Has the surface been photographed?", "Телескопы зарегистрировали точку. Рельеф и очертания на популярных иллюстрациях придуманы художниками.", "The source was unresolved. Surface detail and outline in popular artwork are illustrative.", "physical-properties"],
      ["Гипербола доказывает искусственное происхождение?", "Does a hyperbola prove artificial origin?", "Она помогает восстановить путь из межзвёздного пространства. Происхождение и устройство тела — отдельные вопросы.", "It supports an interstellar path. Origin and construction are separate questions.", "orbit"],
      ["Ускорение означает работающий двигатель?", "Does extra acceleration mean propulsion?", "Наблюдаются отклонения положений от прогноза. Газ и свет тоже переносят импульс.", "The positions depart from a gravity prediction. Gas and light can also carry momentum.", "hypotheses"],
      ["Почему встречаются разные размеры?", "Why are sizes different?", "Один и тот же блеск возможен у меньшей светлой и большей тёмной поверхности. Измерения в ИК дают дополнительные ограничения.", "A small bright surface can resemble a large dark one. Thermal limits narrow the possibilities.", "physical-properties"],
      ["Какая звезда была родительской?", "Which star was the parent?", "Надёжно установить её не удалось. Результат зависит от лучевых скоростей и модели Галактики.", "No host is securely identified. Radial velocities and the Galactic field affect the reconstruction.", "backtrack"]
    ];
    return title("FAQ", tr("Вопросы и заблуждения", "Questions and misconceptions")) + qa.map(([q, e, a, b, id]) => `<details class="qa"><summary>${tr(q, e)}</summary><p>${tr(a, b)}</p>${chapter(id)}</details>`).join("");
  }
  function missing() {
    return title("404", tr("Раздел не найден", "Section not found")) + link("#home", tr("На главную", "Home"), "primary");
  }
  main.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-save]");
    if (!button) return;
    const id = button.dataset.save;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    store("saved", [...saved].join(","));
    button.outerHTML = saveButton(id);
    main.querySelector("button[data-save]")?.focus();
  });
  function render() {
    dialog.close();
    navigation();
    const [key, ...rest] = route().split("/"), id = rest.join("/");
    if (key === "main") {
      history.replaceState(null, "", "#home");
      render();
      return;
    }
    if (["pass", "atlas", "guide"].includes(key)) {
      location.replace("explorer.html#" + key);
      return;
    }
    const views = {
      downloads,
      bookmarks,
      explore,
      gallery,
      authors,
      timeline,
      stations,
      faq,
      graph: () => graph(id),
      home,
      top: home,
      objects: () => title("1I / 2I / 3I", tr("Межзвёздные гости", "Interstellar visitors")) + row("#compare", tr("Сравнительный атлас", "Comparison atlas"), "1I · 2I · 3I") + objects2() + row("#read/comparison", tr("Сравнение", "Comparison")) + row("#read/meteors", tr("Метеоры-кандидаты", "Meteor candidates")),
      compare: () => compare(id, lang, escape).panel(),
      physics: () => physics(id, lang).panel(),
      observations: () => observations(id, lang, escape).panel(),
      claims: () => facts().list(id),
      claim: () => facts().single(id) || missing(),
      chapters: index,
      lab: () => laboratory(id),
      library,
      read: () => read(docs[id]),
      paper: () => paper(id),
      about
    };
    const content = Object.hasOwn(views, key) ? views[key]() : missing();
    main.innerHTML = ["home", "top"].includes(key) ? content : '<div class="wrap lower">' + content + "</div>";
    document.title = (main.querySelector("h1,h2")?.textContent || "1I") + " · ʻOumuamua";
    if (key === "chapters") {
      for (const id2 of ["startMode", "deepMode"]) $(id2).onclick = () => {
        store("depth", id2 === "deepMode" ? "advanced" : "intro");
        render();
        $(id2).focus();
      };
    }
    if (key === "downloads") cacheStatus();
    if (key === "library") catalogue();
    if (key === "authors") authorsList();
    if (key === "graph") graphControls(id);
    if (key === "timeline") timelineControls();
    if (key === "compare") compare(id, lang, escape).controls();
    if (key === "physics") physics(id, lang).controls();
    if (key === "observations") observations(id, lang, escape).controls();
    if (key === "gallery") galleryControls();
    if ($("track")) animateOrbit();
    main.dataset.route = route();
    main.focus({ preventScroll: true });
    scrollTo(0, 0);
  }
  document.querySelector(".skip").addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
  });
  window.addEventListener("hashchange", render);
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !dialog.open && !/INPUT|TEXTAREA/.test(e.target?.tagName)) {
      e.preventDefault();
      search();
    }
    if (e.key === "Escape" && $("links").classList.contains("open") && !dialog.open) {
      $("links").classList.remove("open");
      $("menu").setAttribute("aria-expanded", "false");
      $("menu").focus();
    }
  });
  dialog.addEventListener("click", (e) => {
    if (e.target.closest("a")) dialog.close();
  });
  render();
  if (location.protocol !== "file:" && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(() => {
      cached = true;
      cacheStatus();
    }).catch(() => cacheStatus());
  }
})();
/*! Bundled license information:

dompurify/dist/purify.es.mjs:
  (*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE *)
  (*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE *)
*/
