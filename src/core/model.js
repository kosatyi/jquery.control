import { jQuery } from './jquery.js'
import { Class } from './class.js'
import {
  isArray,
  isPlainObject,
  forEach,
  sortObject,
  isFunction,
} from './utils.js'

function isUnsafeKey(key) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
    return true
  }
  return false
}

/**
 * @template [TInstance=IModel]
 * @typedef {import('./class.js').SubClassConstructor<TInstance>} SubClassConstructor
 */

/** @type {Record<string, SubClassConstructor<any>>} */
const modelRegistry = {}

const Model = Class.extend({
  /** @type {Record<string, any>} */
  $data: {},

  /**
   * @template T
   * @param {T[] | Record<string, T>} object
   * @param {(value: T, key: any, collection: any) => any} callback
   * @param {any} [thisArg]
   */
  forEach(object, callback, thisArg) {
    return forEach(object, callback, thisArg)
  },

  /**
   * @param {Record<string, any>} [data]
   */
  init(data) {
    this.extend(data)
  },

  /**
   * @param {Record<string, any>} [data]
   */
  extend(data) {
    if (data) {
      this.$data = data
    } else {
      this.$data = {}
    }
  },

  /**
   * @template T
   * @param {string} prop
   * @param {T} defaults
   * @returns {any}
   */
  alt(prop, defaults) {
    const val = this.attr(prop)
    return val === undefined || val === null || val === '' ? defaults : val
  },

  defer() {
    return jQuery.Deferred()
  },

  resolve() {
    return this.defer().resolve(this)
  },
  /**
   * @overload
   * @param {string} key
   * @returns {any}
   */
  /**
   * @overload
   * @param {string} key
   * @param {any} value
   * @returns {this}
   */
  /**
   * @param {string} key
   * @param {any} [value]
   * @returns {any}
   */
  attr(key, value) {
    const setter = arguments.length > 1
    if (typeof key !== 'string' || !key) {
      return setter ? this : undefined
    }
    if (!this.$data && setter) {
      this.$data = {}
    }
    const path = key.split('.')
    const prop = /** @type {string} */ (path.pop())
    if (isUnsafeKey(prop)) {
      return setter ? this : undefined
    }

    let aborted = false
    const data = path.reduce((acc, name) => {
      if (aborted || !acc || typeof acc !== 'object') return undefined

      if (isUnsafeKey(name)) {
        aborted = true
        return undefined
      }

      if (Object.prototype.hasOwnProperty.call(acc, name)) {
        const current = acc[name]
        if (current && typeof current === 'object' && current.$data) {
          return current.$data
        }
        if (setter && (current === null || typeof current !== 'object')) {
          acc[name] = {}
        }
        return acc[name]
      }

      if (setter) {
        acc[name] = {}
        return acc[name]
      }

      return undefined
    }, this.$data)

    if (aborted) {
      return setter ? this : undefined
    }

    if (setter) {
      if (data && typeof data === 'object') {
        data[prop] = value
      }
      return this
    }
    const target =
      data && typeof data === 'object' && data.$data ? data.$data : data
    if (
      target &&
      typeof target === 'object' &&
      Object.prototype.hasOwnProperty.call(target, prop)
    ) {
      return target[prop]
    }
    return undefined
  },

  /**
   * @param {IArguments | any[]} args
   * @returns {{ value: any, isArray: boolean, callback: (instance: this, value: any, key: any) => void }}
   */
  eachItem(args) {
    let name = args[1] ? args[0] : null
    let callback = args[1] ? args[1] : args[0]
    let value = name ? this.alt(name, []) : this.$data
    return {
      value: sortObject(value),
      isArray: isArray(value),
      callback: callback,
    }
  },

  /**
   * @overload
   * @param {(instance: this, value: any, key: any) => void} callback
   * @returns {void}
   */
  /**
   * @overload
   * @param {string} name
   * @param {(instance: this, value: any, key: any) => void} callback
   * @returns {void}
   */
  /**
   * @param {...any} rawArgs
   */
  each(...rawArgs) {
    let each = this.eachItem(rawArgs)
    this.forEach(
      each.value,
      function (value, key) {
        each.callback(this.instance(value), value, key)
      },
      this,
    )
  },

  /**
   * @returns {Record<string, any> | any[]}
   */
  serialize() {
    const context = this
    /**
     * @param {any} data
     * @returns {any}
     */
    return (function callback(data) {
      /** @type {Record<string, any> | any[]} */
      const result = isArray(data) ? [] : {}
      for (let prop in data) {
        if (Object.prototype.hasOwnProperty.call(data, prop)) {
          let value = data[prop]
          if (value === context) {
            continue
          }
          if (value && isFunction(value.serialize)) {
            ;/** @type {any} */ (result)[prop] = value.serialize()
          } else {
            if (isArray(value) || isPlainObject(value)) {
              ;/** @type {any} */ (result)[prop] = callback(value)
            } else {
              ;/** @type {any} */ (result)[prop] = value
            }
          }
        }
      }
      return result
    })(this.$data)
  },

  /**
   * @returns {string}
   */
  stringify() {
    return JSON.stringify(this.serialize())
  },
})

/**
 * Instance type of `Model`.
 * @typedef {InstanceType<typeof Model>} IModel
 */

/**
 * @template {Record<string, any>} TProto
 * @overload
 * @param {string} name - model namespace
 * @param {TProto & ThisType<IModel & TProto>} proto - model prototype
 * @returns {SubClassConstructor<IModel & TProto>}
 */

/**
 * @template {Record<string, any>} TProto
 * @template {Record<string, any>} [TExtend=IModel]
 * @overload
 * @param {string} name - model namespace
 * @param {string} extend - parent model namespace
 * @param {TProto & ThisType<IModel & TExtend & TProto>} proto - model prototype
 * @returns {SubClassConstructor<IModel & TExtend & TProto>}
 */

/**
 * @param {string} name
 * @param {string | Record<string, any>} extend
 * @param {Record<string, any>} [proto]
 * @returns {SubClassConstructor<any>}
 */
function createModel(name, extend, proto) {
  if (modelRegistry[name]) {
    return modelRegistry[name]
  }
  const parent =
    typeof extend === 'string'
      ? modelRegistry[extend]
      : /** @type {SubClassConstructor<any>} */ (/** @type {unknown} */ (Model))

  const definition = typeof extend === 'string' ? proto : extend

  modelRegistry[name] = parent.extend(/** @type {any} */ (definition), name)
  return modelRegistry[name]
}

/**
 * @template {Record<string, any>} [T=IModel]
 * @param {string} name
 * @param {any} [data]
 * @returns {(IModel & T) | undefined}
 */
function getModel(name, data) {
  if (typeof modelRegistry[name] !== 'function') return
  return /** @type {IModel & T} */ (new modelRegistry[name](data))
}

export { Model, getModel, createModel }
