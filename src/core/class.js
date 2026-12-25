/**
 * @template [TInstance=Class]
 * @typedef {(new (...args: any[]) => TInstance) & {
 *   extend: <TSub>(instance: TSub & ThisType<TInstance & TSub>, name?: string) => SubClassConstructor<TInstance & TSub>
 *   create: <TSub>(instance: TSub & ThisType<TInstance & TSub>, name?: string) => SubClassConstructor<TInstance & TSub>
 * }} SubClassConstructor
 */

export class Class {
  constructor(...args) {
    if (typeof this.init === 'function') {
      this.init.apply(this, args)
    }
  }

  /** @param {...any} args */
  init(...args) {}

  /** @param {...any} args */
  _super(...args) {}

  /**
   * @param {...any} args
   * @returns {this}
   */
  instance(...args) {
    const Constructor = /** @type {new (...a: any[]) => this} */ (
      this.constructor
    )
    return new Constructor(...args)
  }

  /**
   * @param {string | Function} fn
   * @returns {(...args: any[]) => any}
   */
  proxy(fn) {
    const callback = typeof fn === 'string' ? this[fn] : fn
    const cx = this
    return function () {
      return callback.apply(cx, [this, ...arguments])
    }
  }

  /**
   * @template TBase, TSub
   * @this {new (...args: any[]) => TBase}
   * @param {TSub & ThisType<TBase & TSub>} instance
   * @param {string} [name]
   * @returns {SubClassConstructor<TBase & TSub>}
   */
  static extend(instance, name) {
    const Parent = this
    const parentProto = Parent.prototype

    class SubClass extends Parent {
      constructor(...args) {
        super(...args)
      }
    }

    const proto = SubClass.prototype
    proto.$className = name

    for (const prop of Object.keys(instance)) {
      if (
        typeof parentProto[prop] === 'function' &&
        typeof instance[prop] === 'function' &&
        instance[prop].toString().indexOf('this._super(') !== -1
      ) {
        proto[prop] = (function (parent, propName, method) {
          return function () {
            const temp = this._super
            this._super = parent[propName]
            const result = method.apply(this, arguments)
            this._super = temp
            return result
          }
        })(parentProto, prop, instance[prop])
      } else {
        proto[prop] = instance[prop]
      }
    }

    return /** @type {any} */ (SubClass)
  }

  /**
   * @template TBase, TSub
   * @this {new (...args: any[]) => TBase}
   * @param {TSub & ThisType<TBase & TSub>} instance
   * @param {string} [name]
   * @returns {SubClassConstructor<TBase & TSub>}
   */
  static create(instance, name) {
    return /** @type {any} */ (this).extend(instance, name)
  }
}

/** @type {Record<string, SubClassConstructor<any>>} */
const classRegistry = {}

/**
 * @template {Record<string, any>} TProto
 * @overload
 * @param {string} name
 * @param {TProto & ThisType<Class & TProto>} proto
 * @returns {SubClassConstructor<Class & TProto>}
 */

/**
 * @template {Record<string, any>} TProto
 * @template {Record<string, any>} [TExtend=Class]
 * @overload
 * @param {string} name
 * @param {string} extend
 * @param {TProto & ThisType<Class & TExtend & TProto>} proto
 * @returns {SubClassConstructor<Class & TExtend & TProto>}
 */

/**
 * @param {string} name
 * @param {string | Record<string, any>} extend
 * @param {Record<string, any>} [proto]
 * @returns {SubClassConstructor<any>}
 */
export function createClass(name, extend, proto) {
  if (classRegistry[name]) {
    return classRegistry[name]
  }
  const parent =
    typeof extend === 'string'
      ? classRegistry[extend]
      : /** @type {SubClassConstructor<Class>} */ (
          /** @type {unknown} */ (Class)
        )

  const definition = typeof extend === 'string' ? proto : extend

  classRegistry[name] = parent.extend(/** @type {any} */ (definition), name)
  return classRegistry[name]
}

/**
 * @template {Record<string, any>} [T=Class]
 * @param {string} name
 * @param {any} [data]
 * @returns {(Class & T) | null}
 */
export function getClass(name, data) {
  if (typeof classRegistry[name] !== 'function') return null
  return /** @type {Class & T} */ (new classRegistry[name](data))
}
