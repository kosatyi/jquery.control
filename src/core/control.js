import { jQuery } from './jquery.js'
import { Class } from './class.js'
import { arrayEqual } from './utils.js'

/**
 * @template [TInstance=IControl]
 * @typedef {import('./class.js').SubClassConstructor<TInstance>} SubClassConstructor
 */

/** @type {Record<string, SubClassConstructor<any>>} */
const controlRegistry = {}

/** @type {IControl[]} */
const controls = []

const ATTR = 'control'
const ATTR_SELECTOR = '[' + ATTR + ']'

export const Control = Class.extend({
  window: jQuery(window),
  document: jQuery(document),
  /** @type {ReturnType<typeof jQuery>} */
  element: /** @type {any} */ (null),
  /** @type {any[][] | undefined} */
  _bindings_: undefined,
  /** @type {WeakMap<Function, Function> | undefined} */
  _proxy_cache_weak_: undefined,
  /** @type {Record<string, Function> | undefined} */
  _proxy_cache_method_: undefined,
  /** @type {WeakMap<Function, any> | null | undefined} */
  _delay_map_: undefined,
  /** @type {Set<any> | null | undefined} */
  _delay_set_: undefined,

  /**
   * @param {number} f
   * @param {number} s
   * @param {any[]} p
   * @returns {any[]}
   */
  _addProxy_(f, s, p) {
    if (p.length === f) p[f - 1] = this.proxy(p[f - 1])
    if (p.length === s) p[s - 1] = this.proxy(p[s - 1])
    return p
  },

  /**
   * @param {'on' | 'off'} type
   * @param {IArguments | any[]} params
   * @returns {this}
   */
  _event_(type, params) {
    let args = this.toArray(params)
    args = this._addProxy_(
      2,
      3,
      args,
    )(/** @type {Function} */ this.element[type]).apply(this.element, args)
    return this
  },

  /**
   * @param {any} element
   */
  init(element) {
    this.pushInstance()
    this.initElement(element)
    this.create(element)
  },

  pushInstance() {
    controls.push(this)
  },

  /**
   * @param {any} element
   */
  initElement(element) {
    this.element = jQuery(element)
  },

  /**
   * @param {any} element
   */
  create(element) {},

  /**
   * @param {ArrayLike<any>} arr
   * @returns {any[]}
   */
  toArray(arr) {
    return Array.prototype.slice.call(arr)
  },

  initBindings() {
    if (!this._bindings_) {
      this._bindings_ = []
    }
  },

  /**
   * @param {any[]} args
   */
  addBinding(args) {
    this.initBindings()(/** @type {any[][]} */ this._bindings_).push(
      [].concat(args),
    )
  },

  /**
   * @param {string | Function} fn
   * @returns {any}
   */
  proxy(fn) {
    if (typeof fn === 'function') {
      if (!this._proxy_cache_weak_) this._proxy_cache_weak_ = new WeakMap()
      if (!this._proxy_cache_weak_.has(fn)) {
        this._proxy_cache_weak_.set(fn, this._super(fn))
      }
      return this._proxy_cache_weak_.get(fn)
    }
    if (!this._proxy_cache_method_) this._proxy_cache_method_ = {}
    if (!this._proxy_cache_method_[fn]) {
      this._proxy_cache_method_[fn] = this._super(fn)
    }
    return this._proxy_cache_method_[fn]
  },

  /**
   * @param {...any} args
   */
  find(...args) {
    return this.element.find.apply(this.element, /** @type {any} */ (args))
  },

  /**
   * @param {string} tag
   * @param {string} [className]
   * @param {Record<string, any>} [attrs]
   */
  el(tag, className, attrs) {
    const el = jQuery(document.createElement(tag))
    if (className) el.addClass(className)
    if (attrs) el.attr(attrs)
    return el
  },

  clearProxyCache() {
    if (this._proxy_cache_weak_) {
      this._proxy_cache_weak_ = new WeakMap()
    }
    if (this._proxy_cache_method_) {
      this._proxy_cache_method_ = {}
    }
  },

  /**
   * @param {...any} rawArgs
   * @returns {this}
   */
  bind(...rawArgs) {
    let args = this.toArray(rawArgs)
    this.addBinding(args)
    args = this._addProxy_(3, 4, args)
    let el = /** @type {any} */ (this)[args[0]] || jQuery(args[0])
    el.on.apply(el, args.slice(1))
    return this
  },

  /**
   * @param {...any} rawArgs
   * @returns {this}
   */
  unbind(...rawArgs) {
    let args = this.toArray(rawArgs)
    this.initBindings()
    this._bindings_ = /** @type {any[][]} */ (this._bindings_).filter(
      (item) => arrayEqual(item, args) === false,
    )
    args = this._addProxy_(3, 4, args)
    let el = /** @type {any} */ (this)[args[0]] || jQuery(args[0])
    el.off.apply(el, args.slice(1))
    return this
  },

  /**
   * @returns {this}
   */
  unbindAll() {
    this.initBindings()(/** @type {any[][]} */ this._bindings_).forEach(
      function (value) {
        this.unbind.apply(this, value)
      },
      this,
    )
    this._bindings_ = []
    return this
  },

  /**
   * @param {...any} args
   * @returns {this}
   */
  on(...args) {
    this._event_('on', args)
    return this
  },

  /**
   * @param {...any} args
   * @returns {this}
   */
  off(...args) {
    this._event_('off', args)
    return this
  },

  /**
   * @param {string} name
   * @param {...any} extraParams
   */
  trigger(name, ...extraParams) {
    const event = jQuery.Event(name)
    this.element.trigger.apply(this.element, [event].concat(extraParams))
    return event
  },

  /**
   * @param {string | Function} callback
   * @param {number} [time]
   * @param {...any} extraArgs
   * @returns {this}
   */
  delay(callback, time, ...extraArgs) {
    const proxiedCallback = this.proxy(callback)
    const params = [proxiedCallback, time].concat(extraArgs)
    if (!this._delay_map_) this._delay_map_ = new WeakMap()
    if (!this._delay_set_) this._delay_set_ = new Set()
    if (this._delay_map_.has(proxiedCallback)) {
      clearTimeout(this._delay_map_.get(proxiedCallback))
    }
    const delay = setTimeout.apply(null, /** @type {any} */ (params))
    this._delay_set_.add(delay)
    this._delay_map_.set(proxiedCallback, delay)
    return this
  },

  clearDelayList() {
    if (!this._delay_set_) return true
    this._delay_set_.forEach((delay) => {
      clearTimeout(delay)
    })
    this._delay_set_ = null
    this._delay_map_ = null
  },

  destroy() {
    this.off()
    this.unbindAll()
    this.clearProxyCache()
    this.clearDelayList()
    this.element.removeData()
  },

  /**
   * @returns {boolean}
   */
  canBeDestroyed() {
    const el = this.element.get(0)
    return !el || document.contains(el) === false
  },
})

/**
 * Instance type of `Control`.
 * @typedef {InstanceType<typeof Control>} IControl
 */

/**
 * @param {Element} a
 * @param {Element} b
 * @returns {number}
 */
export function sortControls(a, b) {
  let c = a.querySelectorAll(ATTR_SELECTOR).length,
    d = b.querySelectorAll(ATTR_SELECTOR).length
  if ((c && !d) || c > d) return 1
  if ((!c && d) || c < d) return -1
  return 0
}

/**
 * @param {boolean} [force]
 */
export function cleanControls(force) {
  controls.forEach(function (control, index) {
    if (control.canBeDestroyed() || force) {
      control.destroy()
      controls.splice(index, 1)
    }
  })
}

/**
 * @template {Record<string, any>} TProto
 * @overload
 * @param {string} name - control namespace
 * @param {TProto & ThisType<IControl & TProto>} proto - control prototype
 * @returns {SubClassConstructor<IControl & TProto>}
 */

/**
 * @template {Record<string, any>} TProto
 * @template {Record<string, any>} [TExtend=IControl]
 * @overload
 * @param {string} name - control namespace
 * @param {string} extend - parent control namespace
 * @param {TProto & ThisType<IControl & TExtend & TProto>} proto - control prototype
 * @returns {SubClassConstructor<IControl & TExtend & TProto>}
 */

/**
 * @param {string} name
 * @param {string | Record<string, any>} extend
 * @param {Record<string, any>} [proto]
 * @returns {SubClassConstructor<any>}
 */
export function createControl(name, extend, proto) {
  if (controlRegistry[name]) {
    console.info('control with name [%s] is already exist', name)
    return controlRegistry[name]
  }
  const parent =
    typeof extend === 'string'
      ? controlRegistry[extend]
      : /** @type {SubClassConstructor<any>} */ (
          /** @type {unknown} */ (Control)
        )

  const definition = typeof extend === 'string' ? proto : extend

  controlRegistry[name] = parent.extend(/** @type {any} */ (definition), name)
  return controlRegistry[name]
}

/**
 * @template {Record<string, any>} [T=IControl]
 * @param {string} name
 * @param {...any} args
 * @returns {(IControl & T) | undefined}
 */
export function initControl(name, ...args) {
  const ControlClass = controlRegistry[name]
  if (typeof ControlClass !== 'function') return
  return /** @type {IControl & T} */ (new ControlClass(...args))
}

/**
 * @param {Element | Document} element
 */
export function initControls(element) {
  cleanControls()
  Array.prototype.slice
    .call(element.querySelectorAll(ATTR_SELECTOR))
    .sort(sortControls)
    .forEach(function (item) {
      const attrValue = item.getAttribute(ATTR)
      if (attrValue) {
        attrValue.split(',').forEach(function (name) {
          initControl(name.trim(), item)
        })
      }
      item.removeAttribute(ATTR)
    })
}
