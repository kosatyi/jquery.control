(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.jqctrl = {}));
})(this, (function (exports) { 'use strict';

  /**
   * @external jQuery
   * @type {jQuery}
   */
  const jQuery = window['jQuery'];

  function getType(o) {
    return {}.toString.call(o).match(/\s([a-zA-Z]+)/)[1].toLowerCase();
  }
  /**
   *
   * @param value
   * @return {*}
   */
  function isArray(value) {
    return Array.isArray(value);
  }
  /**
   *
   * @param value
   * @return {boolean}
   */
  function isFunction(value) {
    return typeof value === 'function';
  }

  /**
   *
   * @param o
   * @return {boolean}
   */
  function isAnyObject(o) {
    return getType(o) === 'object';
  }
  /**
   *
   * @param value
   * @returns {*}
   */
  function isPlainObject(value) {
    if (isAnyObject(value) === false) return false;
    return value.constructor === Object && Object.getPrototypeOf(value) === Object.prototype;
  }
  /**
   *
   * @param object
   * @param callback
   * @param thisArg
   */
  function forEach(object, callback, thisArg) {
    let prop,
      context = thisArg || callback;
    for (prop in object) {
      if (object.hasOwnProperty(prop)) {
        callback.call(context, object[prop], prop);
      }
    }
  }

  /**
   *
   * @param obj
   * @returns {{}}
   */
  function sortObject(obj) {
    return Object.keys(obj).sort().reduce(function (result, key) {
      result[key] = obj[key];
      return result;
    }, {});
  }

  /**
   *
   * @param a
   * @param b
   * @return {boolean}
   */
  function arrayEqual(a, b) {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; ++i) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  /**
   *
   * @param path
   * @return {RegExp}
   */
  function pathToRegexp(path) {
    let result,
      keys = [];
    function parse(_, slash, format, key, capture, opt) {
      keys.push({
        name: key,
        optional: !!opt
      });
      slash = slash || '';
      return '' + (opt ? '' : slash) + '(?:' + (opt ? slash : '') + (format || '') + (capture || format && '([^/.]+?)' || '([^/]+?)') + ')' + (opt || '');
    }
    path = path.concat('/?');
    path = path.replace(/\/\(/g, '(?:/').replace(/\+/g, '__plus__').replace(/(\/)?(\.)?:(\w+)(?:(\(.*?\)))?(\?)?/g, parse).replace(/([\/.])/g, '\\$1').replace(/__plus__/g, '(.+)').replace(/\*/g, '(.*)').replace(/@num/g, '\\d+').replace(/@word/g, '\\w+');
    result = new RegExp('^' + path + '$', '');
    result.keys = keys;
    return result;
  }
  /**
   *
   * @param regexp
   * @param path
   * @returns {{}|boolean}
   */
  function pathMatch(regexp, path) {
    let key;
    let match = regexp.exec(path);
    let params = {};
    if (!match) return false;
    for (let i = 1, len = match.length; i < len; ++i) if (key = regexp.keys[i - 1]) params[key.name] = typeof match[i] === 'string' ? decodeURIComponent(match[i]) : match[i];
    return params;
  }

  /**
   * @template [TInstance=Class]
   * @typedef {(new (...args: any[]) => TInstance) & {
   *   extend: <TSub>(instance: TSub & ThisType<TInstance & TSub>, name?: string) => SubClassConstructor<TInstance & TSub>
   *   create: <TSub>(instance: TSub & ThisType<TInstance & TSub>, name?: string) => SubClassConstructor<TInstance & TSub>
   * }} SubClassConstructor
   */

  class Class {
    constructor(...args) {
      if (typeof this.init === 'function') {
        this.init.apply(this, args);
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
      const Constructor = /** @type {new (...a: any[]) => this} */
      this.constructor;
      return new Constructor(...args);
    }

    /**
     * @param {string | Function} fn
     * @returns {(...args: any[]) => any}
     */
    proxy(fn) {
      const callback = typeof fn === 'string' ? this[fn] : fn;
      const cx = this;
      return function () {
        return callback.apply(cx, [this, ...arguments]);
      };
    }

    /**
     * @template TBase, TSub
     * @this {new (...args: any[]) => TBase}
     * @param {TSub & ThisType<TBase & TSub>} instance
     * @param {string} [name]
     * @returns {SubClassConstructor<TBase & TSub>}
     */
    static extend(instance, name) {
      const Parent = this;
      const parentProto = Parent.prototype;
      class SubClass extends Parent {
        constructor(...args) {
          super(...args);
        }
      }
      const proto = SubClass.prototype;
      proto.$className = name;
      for (const prop of Object.keys(instance)) {
        if (typeof parentProto[prop] === 'function' && typeof instance[prop] === 'function' && instance[prop].toString().indexOf('this._super(') !== -1) {
          proto[prop] = function (parent, propName, method) {
            return function () {
              const temp = this._super;
              this._super = parent[propName];
              const result = method.apply(this, arguments);
              this._super = temp;
              return result;
            };
          }(parentProto, prop, instance[prop]);
        } else {
          proto[prop] = instance[prop];
        }
      }
      return /** @type {any} */SubClass;
    }

    /**
     * @template TBase, TSub
     * @this {new (...args: any[]) => TBase}
     * @param {TSub & ThisType<TBase & TSub>} instance
     * @param {string} [name]
     * @returns {SubClassConstructor<TBase & TSub>}
     */
    static create(instance, name) {
      return /** @type {any} */this.extend(instance, name);
    }
  }

  /** @type {Record<string, SubClassConstructor<any>>} */
  const classRegistry = {};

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
  function createClass(name, extend, proto) {
    if (classRegistry[name]) {
      return classRegistry[name];
    }
    const parent = typeof extend === 'string' ? classRegistry[extend] : (/** @type {SubClassConstructor<Class>} */
    /** @type {unknown} */Class);
    const definition = typeof extend === 'string' ? proto : extend;
    classRegistry[name] = parent.extend(/** @type {any} */definition, name);
    return classRegistry[name];
  }

  /**
   * @template {Record<string, any>} [T=Class]
   * @param {string} name
   * @param {any} [data]
   * @returns {(Class & T) | null}
   */
  function getClass(name, data) {
    if (typeof classRegistry[name] !== 'function') return null;
    return /** @type {Class & T} */new classRegistry[name](data);
  }

  function deparam(params, coerce, spaces) {
    let obj = {},
      coerce_types = {
        true: true,
        false: false,
        null: null
      };
    if (spaces) params = params.replace(/\+/g, ' ');
    params.split('&').forEach(function (v) {
      let param = v.split('='),
        key = decodeURIComponent(param[0]),
        val,
        cur = obj,
        i = 0,
        keys = key.split(']['),
        keys_last = keys.length - 1;
      if (/\[/.test(keys[0]) && /]$/.test(keys[keys_last])) {
        keys[keys_last] = keys[keys_last].replace(/]$/, '');
        keys = keys.shift().split('[').concat(keys);
        keys_last = keys.length - 1;
      } else {
        keys_last = 0;
      }
      if (param.length === 2) {
        val = decodeURIComponent(param[1]);
        if (coerce) {
          val = val && !isNaN(val) && +val + '' === val ? +val : val === 'undefined' ? undefined : coerce_types[val] !== undefined ? coerce_types[val] : val;
        }
        if (keys_last) {
          for (; i <= keys_last; i++) {
            key = keys[i] === '' ? cur.length : keys[i];
            cur = cur[key] = i < keys_last ? cur[key] || (keys[i + 1] && isNaN(keys[i + 1]) ? {} : []) : val;
          }
        } else {
          if (Object.prototype.toString.call(obj[key]) === '[object Array]') {
            obj[key].push(val);
          } else if ({}.hasOwnProperty.call(obj, key)) {
            obj[key] = [obj[key], val];
          } else {
            obj[key] = val;
          }
        }
      } else if (key) {
        obj[key] = coerce ? undefined : '';
      }
    });
    return obj;
  }

  /**
   *
   * @type {RegExp}
   */
  const breaker = /[^\[\]]+|\[\]$/g;

  /**
   *
   * @param data
   * @param attr
   * @returns {*|null}
   */
  function attr(data, attr) {
    let i = 0,
      name = (attr || '').split('.'),
      prop = name.pop();
    for (; i < name.length; i++) {
      if (data && data.hasOwnProperty(name[i])) {
        data = data[name[i]];
      } else {
        break;
      }
    }
    return data ? data[prop] : null;
  }

  /**
   *
   * @param obj
   * @returns {*}
   */
  function clean(obj) {
    let prop;
    for (prop in obj) {
      if (obj.hasOwnProperty(prop)) {
        if (obj[prop].length === 0) {
          if (isArray(obj)) obj.splice(prop, 1);
          if (isPlainObject(obj)) delete obj[prop];
        } else if (typeof obj[prop] == 'object') {
          clean(obj[prop]);
        }
      }
    }
    return obj;
  }

  /**
   *
   * @param filter
   * @param coerce
   * @returns {*}
   */
  function getFormData(filter, coerce) {
    let form = this.serializeArray().map(field => [field.name, encodeURIComponent(field.value)].join('=')).join('&');
    let params = deparam(form, coerce, false);
    return filter === true ? clean(params) : params;
  }

  /**
   *
   * @param data
   * @returns {setFormData}
   */
  function setFormData(data) {
    this.find('[name]').each((__, element) => {
      let current = this.find(element);
      let parts = current.attr('name').match(breaker);
      let value = attr(data, parts.join('.'));
      if (value) {
        if (current.is(':radio')) {
          if (current.val() === value) {
            current.prop('checked', true);
          }
        } else if (current.is(':checkbox')) {
          value = isArray(value) ? value : [value];
          if (value.indexOf(current.val()) > -1) {
            current.prop('checked', true);
          }
        } else {
          current.val(value);
        }
      }
    });
    return this;
  }

  let silenceEvent = false;

  /** @function */
  function LocationHander() {
    this.callbacks = [];
  }
  LocationHander.prototype = {
    prefix: '#',
    type: 'hash',
    event: 'hashchange',
    initialize: false,
    url(url, replace) {
      location[replace === true ? 'replace' : 'assign'](url);
      return this;
    },
    getSilence() {
      return silenceEvent;
    },
    setSilence(value) {
      silenceEvent = Boolean(value);
      return this;
    },
    normalize(url) {
      let prefix = String(this.prefix);
      if (url.indexOf('http') === 0) prefix = '';else if (url.indexOf(prefix) === 0) prefix = '';
      return [prefix, url].join('');
    },
    assign(url, silence) {
      return this.setSilence(silence).url(this.normalize(url), false);
    },
    replace(url, silence) {
      return this.setSilence(silence).url(this.normalize(url), true);
    },
    route(route, silence) {
      const url = this.normalize(route);
      if (this.href() !== url) {
        return this.setSilence(silence).url(url, false);
      }
      return this.reload();
    },
    reload() {
      return this.setSilence(false).change();
    },
    origin() {
      return location.origin;
    },
    host() {
      return location.host;
    },
    href() {
      return location[this.type].slice(1);
    },
    indexOf(str, index) {
      return this.href().indexOf(str) === index;
    },
    part(index) {
      return this.href().split('#')[0].split('?')[index] || '';
    },
    query(value, replace, silence) {
      if (arguments.length) {
        value = value ? [this.part(0), $.param(value)].join('?') : this.part(0);
        this[replace ? 'replace' : 'assign'](value, silence);
      } else {
        return deparam(this.part(1));
      }
    },
    path(value, replace, silence) {
      if (arguments.length) {
        value = this.part(1) ? [value, this.part(1)].join('?') : value || '/';
        this[replace ? 'replace' : 'assign'](value, silence);
      } else {
        return this.part(0);
      }
    },
    json(value, replace, silence) {
      let href = this.href();
      let chunk = href.split('#')[0].split('?')[1] || '{}';
      if (arguments.length) {
        value = value ? [this.part(0), JSON.stringify(value)].join('?') : this.part(0);
        this[replace ? 'replace' : 'assign'](value, silence);
      } else {
        try {
          chunk = decodeURIComponent(chunk);
          chunk = JSON.parse(chunk);
        } catch (e) {
          chunk = {};
        }
        return chunk;
      }
    },
    bind(callback) {
      this.callbacks.push(callback);
      this.changeHandler = this.changeHandler || this.change.bind(this);
      if (this.initialize === false) {
        window.addEventListener(this.event, this.changeHandler);
        this.initialize = true;
      }
    },
    unbind(callback) {
      this.callbacks.splice(this.callbacks.indexOf(callback), 1);
    },
    change() {
      if (this.getSilence()) return this.setSilence(false);
      if (this.callbacks.length) {
        for (const index in this.callbacks) {
          if (this.callbacks.hasOwnProperty(index)) {
            this.callbacks[index].call(this);
          }
        }
      }
      return this;
    }
  };
  const UrlLocation = new LocationHander();

  function isUnsafeKey(key) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return true;
    }
    return false;
  }

  /**
   * @template [TInstance=IModel]
   * @typedef {import('./class.js').SubClassConstructor<TInstance>} SubClassConstructor
   */

  /** @type {Record<string, SubClassConstructor<any>>} */
  const modelRegistry = {};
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
      return forEach(object, callback, thisArg);
    },
    /**
     * @param {Record<string, any>} [data]
     */
    init(data) {
      this.extend(data);
    },
    /**
     * @param {Record<string, any>} [data]
     */
    extend(data) {
      if (data) {
        this.$data = data;
      } else {
        this.$data = {};
      }
    },
    /**
     * @template T
     * @param {string} prop
     * @param {T} defaults
     * @returns {any}
     */
    alt(prop, defaults) {
      const val = this.attr(prop);
      return val === undefined || val === null || val === '' ? defaults : val;
    },
    defer() {
      return jQuery.Deferred();
    },
    resolve() {
      return this.defer().resolve(this);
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
      const setter = arguments.length > 1;
      if (typeof key !== 'string' || !key) {
        return setter ? this : undefined;
      }
      if (!this.$data && setter) {
        this.$data = {};
      }
      const path = key.split('.');
      const prop = /** @type {string} */path.pop();
      if (isUnsafeKey(prop)) {
        return setter ? this : undefined;
      }
      let aborted = false;
      const data = path.reduce((acc, name) => {
        if (aborted || !acc || typeof acc !== 'object') return undefined;
        if (isUnsafeKey(name)) {
          aborted = true;
          return undefined;
        }
        if (Object.prototype.hasOwnProperty.call(acc, name)) {
          const current = acc[name];
          if (current && typeof current === 'object' && current.$data) {
            return current.$data;
          }
          if (setter && (current === null || typeof current !== 'object')) {
            acc[name] = {};
          }
          return acc[name];
        }
        if (setter) {
          acc[name] = {};
          return acc[name];
        }
        return undefined;
      }, this.$data);
      if (aborted) {
        return setter ? this : undefined;
      }
      if (setter) {
        if (data && typeof data === 'object') {
          data[prop] = value;
        }
        return this;
      }
      const target = data && typeof data === 'object' && data.$data ? data.$data : data;
      if (target && typeof target === 'object' && Object.prototype.hasOwnProperty.call(target, prop)) {
        return target[prop];
      }
      return undefined;
    },
    /**
     * @param {IArguments | any[]} args
     * @returns {{ value: any, isArray: boolean, callback: (instance: this, value: any, key: any) => void }}
     */
    eachItem(args) {
      let name = args[1] ? args[0] : null;
      let callback = args[1] ? args[1] : args[0];
      let value = name ? this.alt(name, []) : this.$data;
      return {
        value: sortObject(value),
        isArray: isArray(value),
        callback: callback
      };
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
      let each = this.eachItem(rawArgs);
      this.forEach(each.value, function (value, key) {
        each.callback(this.instance(value), value, key);
      }, this);
    },
    /**
     * @returns {Record<string, any> | any[]}
     */
    serialize() {
      const context = this;
      /**
       * @param {any} data
       * @returns {any}
       */
      return function callback(data) {
        /** @type {Record<string, any> | any[]} */
        const result = isArray(data) ? [] : {};
        for (let prop in data) {
          if (Object.prototype.hasOwnProperty.call(data, prop)) {
            let value = data[prop];
            if (value === context) {
              continue;
            }
            if (value && isFunction(value.serialize)) {
              result[prop] = value.serialize();
            } else {
              if (isArray(value) || isPlainObject(value)) {
                result[prop] = callback(value);
              } else {
                result[prop] = value;
              }
            }
          }
        }
        return result;
      }(this.$data);
    },
    /**
     * @returns {string}
     */
    stringify() {
      return JSON.stringify(this.serialize());
    }
  });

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
      return modelRegistry[name];
    }
    const parent = typeof extend === 'string' ? modelRegistry[extend] : (/** @type {SubClassConstructor<any>} */ /** @type {unknown} */Model);
    const definition = typeof extend === 'string' ? proto : extend;
    modelRegistry[name] = parent.extend(/** @type {any} */definition, name);
    return modelRegistry[name];
  }

  /**
   * @template {Record<string, any>} [T=IModel]
   * @param {string} name
   * @param {any} [data]
   * @returns {(IModel & T) | undefined}
   */
  function getModel(name, data) {
    if (typeof modelRegistry[name] !== 'function') return;
    return /** @type {IModel & T} */new modelRegistry[name](data);
  }

  /**
   * @typedef {import('./class.js').Class} Class
   * @typedef {import('./model.js').IModel} IModel
   */

  /**
   * @typedef {(request: RouterRequest, response: RouterResponse, next: () => void) => any} RouterMiddleware
   */

  /**
   * @type {Record<string, (run: (path: string) => void) => void>}
   */
  const listener = {
    hashchange(run) {
      UrlLocation.bind(function () {
        run(UrlLocation.path());
      });
      if (UrlLocation.part(0) === '') {
        UrlLocation.assign('/');
      } else {
        run(UrlLocation.path());
      }
    }
  };
  createModel('router.queue', {
    /** @type {Array<() => void>} */
    callbacks: [],
    /** @type {RouterResponse} */
    response: (/** @type {any} */null),
    /** @type {Record<string, PromiseLike<any>>} */
    list: {},
    /**
     * @param {RouterResponse} response
     */
    init(response) {
      this.callbacks = [];
      this.response = response;
      this.reset();
    },
    reset() {
      this.list = {};
      this.callbacks.length = 0;
    },
    /**
     * @param {string} name
     * @returns {boolean}
     */
    has(name) {
      return Object.prototype.hasOwnProperty.call(this.list, name);
    },
    /**
     * @returns {boolean}
     */
    empty() {
      return Object.keys(this.list).length === 0;
    },
    /**
     * @param {string} name
     * @param {any} [value]
     */
    complete(name, value) {
      this.remove(name);
      this.response.attr(name, value);
      if (this.empty()) {
        this.callbacks.forEach(callback => {
          this.callbacks.splice(this.callbacks.indexOf(callback), 1);
          callback();
        });
      }
    },
    /**
     * @param {string} name
     * @returns {this}
     */
    remove(name) {
      if (this.has(name)) {
        delete this.list[name];
      }
      return this;
    },
    /**
     * @param {() => void} fn
     * @returns {this}
     */
    then(fn) {
      if (this.empty()) {
        fn();
      } else {
        this.callbacks.push(fn);
      }
      return this;
    },
    stop() {
      Object.keys(this.list).forEach(name => {
        this.remove(name);
      });
      this.list = {};
      this.callbacks.length = 0;
    },
    /**
     * @param {string} name
     * @param {any} [response]
     */
    notify(name, response) {
      if (this.has(name)) {
        this.complete(name, response);
      }
    },
    /**
     * @param {string} name
     * @param {PromiseLike<any>} promise
     * @returns {this}
     */
    add(name, promise) {
      this.list[name] = promise.then(content => {
        this.notify(name, content);
      }, () => {
        this.notify(name);
      });
      return this;
    }
  });

  /**
   * @typedef {InstanceType<typeof RouterQueueModel>} RouterQueue
   */

  createModel('router.response', {
    /** @type {RouterQueue} */
    defer: (/** @type {any} */null),
    /**
     * @param {Record<string, any>} [data]
     */
    init(data) {
      this.extend(data);
      this.defer = /** @type {RouterQueue} */getModel('router.queue', this);
    },
    /**
     * @param {string} name
     * @param {PromiseLike<any>} defer
     * @returns {this}
     */
    queue(name, defer) {
      this.defer.add(name, defer);
      return this;
    },
    /**
     * @param {() => void} callback
     * @returns {this}
     */
    then(callback) {
      this.defer.then(callback);
      return this;
    },
    /**
     * @returns {this}
     */
    stop() {
      this.defer.stop();
      return this;
    },
    /**
     * @param {any} wrapper
     * @param {any} template
     * @param {any} [data]
     */
    render(wrapper, template, data) {
      console.info('render function call', wrapper, template, data);
    }
  });

  /**
   * @typedef {InstanceType<typeof RouterResponseModel>} RouterResponse
   */

  createModel('router.request', {
    /**
     * @returns {Record<string, any>}
     */
    query() {
      let query = UrlLocation.query();
      this.attr('query', query);
      return query;
    },
    /**
     * @param {string | RegExp} exp
     * @returns {boolean}
     */
    match(exp) {
      return new RegExp(exp).test(this.attr('path'));
    },
    /**
     * @param {string} name
     * @param {string} [method]
     * @param {...any} args
     * @returns {any}
     */
    model(name, method, ...args) {
      const model = getModel(name);
      if (model && method && typeof model[method] === 'function') {
        return model[method].apply(model, args);
      }
      return model;
    },
    /**
     * @returns {string}
     */
    getChildPath() {
      return '/'.concat(this.alt('params._path_', ''));
    },
    /**
     * @param {string} value
     */
    path(value) {
      this.attr('path', value);
    },
    /**
     * @param {Record<string, any>} [data]
     */
    params(data) {
      data = Object.assign({}, this.alt('parent', {}), data || {});
      this.attr('params', data);
      this.attr('parent', data);
    }
  });

  /**
   * @typedef {InstanceType<typeof RouterRequestModel>} RouterRequest
   */

  createClass('route', {
    /** @type {Record<string, any> | false} */
    params: {},
    /** @type {RouterMiddleware[]} */
    callbacks: [],
    /** @type {string} */
    name: '',
    /** @type {string} */
    path: '',
    /** @type {any} */
    regex: null,
    /**
     * @param {string} name
     */
    init(name) {
      this.params = {};
      this.callbacks = [];
      this.name = name;
      this.regex = pathToRegexp(name);
    },
    /**
     * @param {RouterMiddleware} fn
     * @returns {this}
     */
    then(fn) {
      this.callbacks.push(fn);
      return this;
    },
    /**
     * @param {string} path
     * @returns {boolean}
     */
    match(path) {
      this.path = path;
      this.params = pathMatch(this.regex, this.path);
      return !!this.params;
    },
    /**
     * @returns {RouterMiddleware[]}
     */
    getCallbacks() {
      return this.callbacks;
    }
  });

  /**
   * @typedef {InstanceType<typeof RouteClass>} Route
   */

  const Router = createClass('router', {
    /** @type {RouterMiddleware[]} */
    _before_: [],
    /** @type {RouterMiddleware[]} */
    _after_: [],
    /** @type {Record<string, Route>} */
    _routes_: {},
    /** @type {RouterRequest} */
    request: (/** @type {any} */null),
    /** @type {RouterResponse} */
    response: (/** @type {any} */null),
    init() {
      this._before_ = [];
      this._after_ = [];
      this._routes_ = {};
      this.request = /** @type {RouterRequest} */getModel('router.request');
      this.response = /** @type {RouterResponse} */getModel('router.response');
    },
    prepare() {
      this.request.attr('path', '');
      this.request.attr('params', {});
      this.request.attr('parent', {});
      this.response.attr('data', {});
      this.response.stop();
    },
    /**
     * @param {string} path
     * @returns {Route}
     */
    route(path) {
      let route = this._routes_[path] || (/** @type {Route} */getClass('route', path));
      this._routes_[path] = route;
      return route;
    },
    /**
     * @param {string} path
     * @returns {Route}
     */
    use(path) {
      return this.route(path.concat('/', ':_path_(*)?'));
    },
    /**
     * @param {RouterMiddleware} fn
     * @returns {this}
     */
    before(fn) {
      this._before_.push(fn);
      return this;
    },
    /**
     * @param {RouterMiddleware} fn
     * @returns {this}
     */
    after(fn) {
      this._after_.push(fn);
      return this;
    },
    /**
     * @param {any} _context
     * @param {RouterRequest} request
     * @param {RouterResponse} response
     * @param {() => void} [next]
     */
    call(_context, request, response, next) {
      this.request = request;
      this.response = response;
      this.find(this.request.getChildPath(), next);
    },
    /**
     * @param {any} context
     * @param {[RouterRequest, RouterResponse, (() => void)?]} params
     */
    apply(context, params) {
      this.call(context, params[0], params[1], params[2]);
    },
    /**
     * @param {RouterMiddleware[]} list
     * @param {(() => void) | boolean} [complete]
     */
    process(list, complete) {
      (function next(cx, index) {
        /** @type {[RouterRequest, RouterResponse, () => void]} */
        let params = [cx.request, cx.response, function () {
          cx.response.then(function () {
            next(cx, ++index);
          });
        }];
        let route = list[index] || false;
        if (route === false) {
          return typeof complete === 'function' && complete.call(cx);
        }
        route.apply(cx, params);
      })(this, 0);
    },
    /**
     * @param {Route} route
     * @param {(() => void) | boolean} [complete]
     */
    start(route, complete) {
      this.request.path(route.path);
      this.request.params(route.params || {});
      this.request.query();
      this.process(this._before_, function () {
        this.process(route.getCallbacks(), function () {
          this.process(this._after_, complete);
        });
      });
    },
    /**
     * @param {string} path
     * @param {(() => void) | boolean} [complete]
     */
    find(path, complete) {
      let result = /** @type {Route} */getClass('route', path);
      if (complete === true) {
        this.prepare();
      }
      for (const key in this._routes_) {
        if (Object.prototype.hasOwnProperty.call(this._routes_, key)) {
          const route = this._routes_[key];
          if (route.match(path)) {
            result = route;
            break;
          }
        }
      }
      this.start(result, complete);
    },
    /**
     * @param {'hashchange' | string | ((run: (path: string) => void) => void)} callback
     * @returns {this}
     */
    listen(callback) {
      const handler = typeof callback === 'string' && typeof listener[callback] === 'function' ? listener[callback] : (/** @type {(run: (path: string) => void) => void} */callback);
      handler(function (that) {
        return function (path) {
          that.find(path, true);
        };
      }(this));
      return this;
    }
  });

  /**
   * @template [TInstance=IControl]
   * @typedef {import('./class.js').SubClassConstructor<TInstance>} SubClassConstructor
   */

  /** @type {Record<string, SubClassConstructor<any>>} */
  const controlRegistry = {};

  /** @type {IControl[]} */
  const controls = [];
  const ATTR = 'control';
  const ATTR_SELECTOR = '[' + ATTR + ']';
  const Control = Class.extend({
    window: jQuery(window),
    document: jQuery(document),
    /** @type {ReturnType<typeof jQuery>} */
    element: (/** @type {any} */null),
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
      if (p.length === f) p[f - 1] = this.proxy(p[f - 1]);
      if (p.length === s) p[s - 1] = this.proxy(p[s - 1]);
      return p;
    },
    /**
     * @param {'on' | 'off'} type
     * @param {IArguments | any[]} params
     * @returns {this}
     */
    _event_(type, params) {
      let args = this.toArray(params);
      args = this._addProxy_(2, 3, args)(/** @type {Function} */this.element[type]).apply(this.element, args);
      return this;
    },
    /**
     * @param {any} element
     */
    init(element) {
      this.pushInstance();
      this.initElement(element);
      this.create(element);
    },
    pushInstance() {
      controls.push(this);
    },
    /**
     * @param {any} element
     */
    initElement(element) {
      this.element = jQuery(element);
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
      return Array.prototype.slice.call(arr);
    },
    initBindings() {
      if (!this._bindings_) {
        this._bindings_ = [];
      }
    },
    /**
     * @param {any[]} args
     */
    addBinding(args) {
      this.initBindings()(/** @type {any[][]} */this._bindings_).push([].concat(args));
    },
    /**
     * @param {string | Function} fn
     * @returns {any}
     */
    proxy(fn) {
      if (typeof fn === 'function') {
        if (!this._proxy_cache_weak_) this._proxy_cache_weak_ = new WeakMap();
        if (!this._proxy_cache_weak_.has(fn)) {
          this._proxy_cache_weak_.set(fn, this._super(fn));
        }
        return this._proxy_cache_weak_.get(fn);
      }
      if (!this._proxy_cache_method_) this._proxy_cache_method_ = {};
      if (!this._proxy_cache_method_[fn]) {
        this._proxy_cache_method_[fn] = this._super(fn);
      }
      return this._proxy_cache_method_[fn];
    },
    /**
     * @param {...any} args
     */
    find(...args) {
      return this.element.find.apply(this.element, /** @type {any} */args);
    },
    /**
     * @param {string} tag
     * @param {string} [className]
     * @param {Record<string, any>} [attrs]
     */
    el(tag, className, attrs) {
      const el = jQuery(document.createElement(tag));
      if (className) el.addClass(className);
      if (attrs) el.attr(attrs);
      return el;
    },
    clearProxyCache() {
      if (this._proxy_cache_weak_) {
        this._proxy_cache_weak_ = new WeakMap();
      }
      if (this._proxy_cache_method_) {
        this._proxy_cache_method_ = {};
      }
    },
    /**
     * @param {...any} rawArgs
     * @returns {this}
     */
    bind(...rawArgs) {
      let args = this.toArray(rawArgs);
      this.addBinding(args);
      args = this._addProxy_(3, 4, args);
      let el = /** @type {any} */this[args[0]] || jQuery(args[0]);
      el.on.apply(el, args.slice(1));
      return this;
    },
    /**
     * @param {...any} rawArgs
     * @returns {this}
     */
    unbind(...rawArgs) {
      let args = this.toArray(rawArgs);
      this.initBindings();
      this._bindings_ = /** @type {any[][]} */this._bindings_.filter(item => arrayEqual(item, args) === false);
      args = this._addProxy_(3, 4, args);
      let el = /** @type {any} */this[args[0]] || jQuery(args[0]);
      el.off.apply(el, args.slice(1));
      return this;
    },
    /**
     * @returns {this}
     */
    unbindAll() {
      this.initBindings()(/** @type {any[][]} */this._bindings_).forEach(function (value) {
        this.unbind.apply(this, value);
      }, this);
      this._bindings_ = [];
      return this;
    },
    /**
     * @param {...any} args
     * @returns {this}
     */
    on(...args) {
      this._event_('on', args);
      return this;
    },
    /**
     * @param {...any} args
     * @returns {this}
     */
    off(...args) {
      this._event_('off', args);
      return this;
    },
    /**
     * @param {string} name
     * @param {...any} extraParams
     */
    trigger(name, ...extraParams) {
      const event = jQuery.Event(name);
      this.element.trigger.apply(this.element, [event].concat(extraParams));
      return event;
    },
    /**
     * @param {string | Function} callback
     * @param {number} [time]
     * @param {...any} extraArgs
     * @returns {this}
     */
    delay(callback, time, ...extraArgs) {
      const proxiedCallback = this.proxy(callback);
      const params = [proxiedCallback, time].concat(extraArgs);
      if (!this._delay_map_) this._delay_map_ = new WeakMap();
      if (!this._delay_set_) this._delay_set_ = new Set();
      if (this._delay_map_.has(proxiedCallback)) {
        clearTimeout(this._delay_map_.get(proxiedCallback));
      }
      const delay = setTimeout.apply(null, /** @type {any} */params);
      this._delay_set_.add(delay);
      this._delay_map_.set(proxiedCallback, delay);
      return this;
    },
    clearDelayList() {
      if (!this._delay_set_) return true;
      this._delay_set_.forEach(delay => {
        clearTimeout(delay);
      });
      this._delay_set_ = null;
      this._delay_map_ = null;
    },
    destroy() {
      this.off();
      this.unbindAll();
      this.clearProxyCache();
      this.clearDelayList();
      this.element.removeData();
    },
    /**
     * @returns {boolean}
     */
    canBeDestroyed() {
      const el = this.element.get(0);
      return !el || document.contains(el) === false;
    }
  });

  /**
   * Instance type of `Control`.
   * @typedef {InstanceType<typeof Control>} IControl
   */

  /**
   * @param {Element} a
   * @param {Element} b
   * @returns {number}
   */
  function sortControls(a, b) {
    let c = a.querySelectorAll(ATTR_SELECTOR).length,
      d = b.querySelectorAll(ATTR_SELECTOR).length;
    if (c && !d || c > d) return 1;
    if (!c && d || c < d) return -1;
    return 0;
  }

  /**
   * @param {boolean} [force]
   */
  function cleanControls(force) {
    controls.forEach(function (control, index) {
      if (control.canBeDestroyed() || force) {
        control.destroy();
        controls.splice(index, 1);
      }
    });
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
  function createControl(name, extend, proto) {
    if (controlRegistry[name]) {
      console.info('control with name [%s] is already exist', name);
      return controlRegistry[name];
    }
    const parent = typeof extend === 'string' ? controlRegistry[extend] : (/** @type {SubClassConstructor<any>} */
    /** @type {unknown} */Control);
    const definition = typeof extend === 'string' ? proto : extend;
    controlRegistry[name] = parent.extend(/** @type {any} */definition, name);
    return controlRegistry[name];
  }

  /**
   * @template {Record<string, any>} [T=IControl]
   * @param {string} name
   * @param {...any} args
   * @returns {(IControl & T) | undefined}
   */
  function initControl(name, ...args) {
    const ControlClass = controlRegistry[name];
    if (typeof ControlClass !== 'function') return;
    return /** @type {IControl & T} */new ControlClass(...args);
  }

  /**
   * @param {Element | Document} element
   */
  function initControls(element) {
    cleanControls();
    Array.prototype.slice.call(element.querySelectorAll(ATTR_SELECTOR)).sort(sortControls).forEach(function (item) {
      const attrValue = item.getAttribute(ATTR);
      if (attrValue) {
        attrValue.split(',').forEach(function (name) {
          initControl(name.trim(), item);
        });
      }
      item.removeAttribute(ATTR);
    });
  }

  //
  jQuery.fn.setFormData = setFormData;
  jQuery.fn.getFormData = getFormData;
  jQuery.fn.initControls = function () {
    this.each(function (index, element) {
      initControls(element);
    });
  };

  exports.$ = jQuery;
  exports.Class = Class;
  exports.Control = Control;
  exports.Model = Model;
  exports.Router = Router;
  exports.UrlLocation = UrlLocation;
  exports.cleanControls = cleanControls;
  exports.createClass = createClass;
  exports.createControl = createControl;
  exports.createModel = createModel;
  exports.deparam = deparam;
  exports.getClass = getClass;
  exports.getModel = getModel;
  exports.initControl = initControl;
  exports.pathMatch = pathMatch;
  exports.pathToRegexp = pathToRegexp;

}));
