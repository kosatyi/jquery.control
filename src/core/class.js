import { isFunction } from './utils.js'

const classRegistry = {}

const initState = { value: false }

const hasSuper = (fn) => {
  return !!~fn.toString().indexOf('this._super(')
}

const setPrototypeOf = function (o, p) {
  const setPrototypeOf = Object.setPrototypeOf
    ? Object.setPrototypeOf.bind(null)
    : function _setPrototypeOf(o, p) {
        o.__proto__ = p
        return o
      }
  return setPrototypeOf(o, p)
}

const newConstructor = function (parent, params) {
  const a = [null]
  a.push.apply(a, params)
  return Function.bind.apply(parent, a)
}

export function newInstance(parent, params, extend) {
  const Constructor = newConstructor(parent, params)
  const instance = new Constructor()
  if (extend) setPrototypeOf(instance, extend.prototype)
  return instance
}

const superMethod = function (parent, name, method) {
  return function () {
    let temp = this._super,
      result
    this._super = parent[name]
    result = method.apply(this, arguments)
    this._super = temp
    return result
  }
}

const assign = function (target, instance) {
  let prop,
    proto,
    parent = target.prototype
  initState.value = true
  proto = new target()
  initState.value = false
  for (prop in instance) {
    if (instance.hasOwnProperty(prop)) {
      if (
        isFunction(parent[prop]) &&
        isFunction(instance[prop]) &&
        hasSuper(instance[prop])
      ) {
        proto[prop] = superMethod(parent, prop, instance[prop])
      } else {
        proto[prop] = instance[prop]
      }
    }
  }
  return proto
}

export function Class() {}

Class.prototype = {
  _super() {},
  instance() {
    return newInstance(this.constructor, arguments)
  },
  proxy(fn) {
    fn = typeof fn == 'string' ? this[fn] : fn
    return (function (cx, cb) {
      return function () {
        return cb.apply(cx, [this].concat([].slice.call(arguments)))
      }
    })(this, fn)
  },
}
/**
 * @typedef {typeof Class.prototype} IClassPrototype
 */

/**
 * @template T
 * @param {T} instance
 * @param {string} [name]
 * @returns {T & Class}
 */
function extend(instance, name) {
  function Class() {
    if (!initState.value && this.init) this.init.apply(this, arguments)
  }
  Class.prototype = assign(this, instance)
  Class.prototype.$className = name
  Class.prototype.constructor = Class
  Class.extend = extend
  return /** @type {any} */ (Class)
}

Class.extend = extend

/**
 * @typedef {typeof Class} IClass
 */

/**
 * @template TProto
 * @overload
 * @param {string} name - class namespace
 * @param {TProto & ThisType<IClass & TProto>} proto - class prototype
 * @returns {TProto} - return class
 */

/**
 * @template TExtend, TProto
 * @overload
 * @param {string} name - class namespace
 * @param {TExtend} extend - parent class namespace
 * @param {TProto & ThisType<IClass & TProto>} proto - class prototype
 * @returns {TExtend & TProto} - return class
 */

/**
 * @param {string} name
 * @param {any} extend
 * @param {any} [proto]
 */
export function createClass(name, extend, proto) {
  if (classRegistry[name]) {
    return classRegistry[name]
  }
  /**
   * @type {extend & proto}
   * @extends Class
   */
  classRegistry[name] = (proto ? classRegistry[extend] : Class).extend(
    proto ? proto : extend,
    name,
  )
  return classRegistry[name]
}
/**
 *
 * @param {string} name
 * @param {Record<string,any>} data
 * @returns {Class}
 */
export function getClass(name, data) {
  if (typeof classRegistry[name] !== 'function') return null
  return new classRegistry[name](data)
}
