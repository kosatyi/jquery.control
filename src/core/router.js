import { createClass, getClass } from './class.js'
import { createModel, getModel } from './model.js'
import { UrlLocation } from './location.js'
import { pathToRegexp, pathMatch } from './utils.js'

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
      run(UrlLocation.path())
    })
    if (UrlLocation.part(0) === '') {
      UrlLocation.assign('/')
    } else {
      run(UrlLocation.path())
    }
  },
}

const RouterQueueModel = createModel('router.queue', {
  /** @type {Array<() => void>} */
  callbacks: [],
  /** @type {RouterResponse} */
  response: /** @type {any} */ (null),
  /** @type {Record<string, PromiseLike<any>>} */
  list: {},

  /**
   * @param {RouterResponse} response
   */
  init(response) {
    this.callbacks = []
    this.response = response
    this.reset()
  },

  reset() {
    this.list = {}
    this.callbacks.length = 0
  },

  /**
   * @param {string} name
   * @returns {boolean}
   */
  has(name) {
    return Object.prototype.hasOwnProperty.call(this.list, name)
  },

  /**
   * @returns {boolean}
   */
  empty() {
    return Object.keys(this.list).length === 0
  },

  /**
   * @param {string} name
   * @param {any} [value]
   */
  complete(name, value) {
    this.remove(name)
    this.response.attr(name, value)
    if (this.empty()) {
      this.callbacks.forEach((callback) => {
        this.callbacks.splice(this.callbacks.indexOf(callback), 1)
        callback()
      })
    }
  },

  /**
   * @param {string} name
   * @returns {this}
   */
  remove(name) {
    if (this.has(name)) {
      delete this.list[name]
    }
    return this
  },

  /**
   * @param {() => void} fn
   * @returns {this}
   */
  then(fn) {
    if (this.empty()) {
      fn()
    } else {
      this.callbacks.push(fn)
    }
    return this
  },

  stop() {
    Object.keys(this.list).forEach((name) => {
      this.remove(name)
    })
    this.list = {}
    this.callbacks.length = 0
  },

  /**
   * @param {string} name
   * @param {any} [response]
   */
  notify(name, response) {
    if (this.has(name)) {
      this.complete(name, response)
    }
  },

  /**
   * @param {string} name
   * @param {PromiseLike<any>} promise
   * @returns {this}
   */
  add(name, promise) {
    this.list[name] = promise.then(
      (content) => {
        this.notify(name, content)
      },
      () => {
        this.notify(name)
      },
    )
    return this
  },
})

/**
 * @typedef {InstanceType<typeof RouterQueueModel>} RouterQueue
 */

const RouterResponseModel = createModel('router.response', {
  /** @type {RouterQueue} */
  defer: /** @type {any} */ (null),

  /**
   * @param {Record<string, any>} [data]
   */
  init(data) {
    this.extend(data)
    this.defer = /** @type {RouterQueue} */ (getModel('router.queue', this))
  },

  /**
   * @param {string} name
   * @param {PromiseLike<any>} defer
   * @returns {this}
   */
  queue(name, defer) {
    this.defer.add(name, defer)
    return this
  },

  /**
   * @param {() => void} callback
   * @returns {this}
   */
  then(callback) {
    this.defer.then(callback)
    return this
  },

  /**
   * @returns {this}
   */
  stop() {
    this.defer.stop()
    return this
  },

  /**
   * @param {any} wrapper
   * @param {any} template
   * @param {any} [data]
   */
  render(wrapper, template, data) {
    console.info('render function call', wrapper, template, data)
  },
})

/**
 * @typedef {InstanceType<typeof RouterResponseModel>} RouterResponse
 */

const RouterRequestModel = createModel('router.request', {
  /**
   * @returns {Record<string, any>}
   */
  query() {
    let query = UrlLocation.query()
    this.attr('query', query)
    return query
  },

  /**
   * @param {string | RegExp} exp
   * @returns {boolean}
   */
  match(exp) {
    return new RegExp(exp).test(this.attr('path'))
  },

  /**
   * @param {string} name
   * @param {string} [method]
   * @param {...any} args
   * @returns {any}
   */
  model(name, method, ...args) {
    const model = getModel(name)
    if (model && method && typeof model[method] === 'function') {
      return model[method].apply(model, args)
    }
    return model
  },

  /**
   * @returns {string}
   */
  getChildPath() {
    return '/'.concat(this.alt('params._path_', ''))
  },

  /**
   * @param {string} value
   */
  path(value) {
    this.attr('path', value)
  },

  /**
   * @param {Record<string, any>} [data]
   */
  params(data) {
    data = Object.assign({}, this.alt('parent', {}), data || {})
    this.attr('params', data)
    this.attr('parent', data)
  },
})

/**
 * @typedef {InstanceType<typeof RouterRequestModel>} RouterRequest
 */

const RouteClass = createClass('route', {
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
    this.params = {}
    this.callbacks = []
    this.name = name
    this.regex = pathToRegexp(name)
  },

  /**
   * @param {RouterMiddleware} fn
   * @returns {this}
   */
  then(fn) {
    this.callbacks.push(fn)
    return this
  },

  /**
   * @param {string} path
   * @returns {boolean}
   */
  match(path) {
    this.path = path
    this.params = pathMatch(this.regex, this.path)
    return !!this.params
  },

  /**
   * @returns {RouterMiddleware[]}
   */
  getCallbacks() {
    return this.callbacks
  },
})

/**
 * @typedef {InstanceType<typeof RouteClass>} Route
 */

export const Router = createClass('router', {
  /** @type {RouterMiddleware[]} */
  _before_: [],
  /** @type {RouterMiddleware[]} */
  _after_: [],
  /** @type {Record<string, Route>} */
  _routes_: {},
  /** @type {RouterRequest} */
  request: /** @type {any} */ (null),
  /** @type {RouterResponse} */
  response: /** @type {any} */ (null),

  init() {
    this._before_ = []
    this._after_ = []
    this._routes_ = {}
    this.request = /** @type {RouterRequest} */ (getModel('router.request'))
    this.response = /** @type {RouterResponse} */ (getModel('router.response'))
  },

  prepare() {
    this.request.attr('path', '')
    this.request.attr('params', {})
    this.request.attr('parent', {})
    this.response.attr('data', {})
    this.response.stop()
  },

  /**
   * @param {string} path
   * @returns {Route}
   */
  route(path) {
    let route =
      this._routes_[path] || /** @type {Route} */ (getClass('route', path))
    this._routes_[path] = route
    return route
  },

  /**
   * @param {string} path
   * @returns {Route}
   */
  use(path) {
    return this.route(path.concat('/', ':_path_(*)?'))
  },

  /**
   * @param {RouterMiddleware} fn
   * @returns {this}
   */
  before(fn) {
    this._before_.push(fn)
    return this
  },

  /**
   * @param {RouterMiddleware} fn
   * @returns {this}
   */
  after(fn) {
    this._after_.push(fn)
    return this
  },

  /**
   * @param {any} _context
   * @param {RouterRequest} request
   * @param {RouterResponse} response
   * @param {() => void} [next]
   */
  call(_context, request, response, next) {
    this.request = request
    this.response = response
    this.find(this.request.getChildPath(), next)
  },

  /**
   * @param {any} context
   * @param {[RouterRequest, RouterResponse, (() => void)?]} params
   */
  apply(context, params) {
    this.call(context, params[0], params[1], params[2])
  },

  /**
   * @param {RouterMiddleware[]} list
   * @param {(() => void) | boolean} [complete]
   */
  process(list, complete) {
    ;(function next(cx, index) {
      /** @type {[RouterRequest, RouterResponse, () => void]} */
      let params = [
        cx.request,
        cx.response,
        function () {
          cx.response.then(function () {
            next(cx, ++index)
          })
        },
      ]
      let route = list[index] || false
      if (route === false) {
        return typeof complete === 'function' && complete.call(cx)
      }
      route.apply(cx, params)
    })(this, 0)
  },

  /**
   * @param {Route} route
   * @param {(() => void) | boolean} [complete]
   */
  start(route, complete) {
    this.request.path(route.path)
    this.request.params(route.params || {})
    this.request.query()
    this.process(this._before_, function () {
      this.process(route.getCallbacks(), function () {
        this.process(this._after_, complete)
      })
    })
  },

  /**
   * @param {string} path
   * @param {(() => void) | boolean} [complete]
   */
  find(path, complete) {
    let result = /** @type {Route} */ (getClass('route', path))
    if (complete === true) {
      this.prepare()
    }
    for (const key in this._routes_) {
      if (Object.prototype.hasOwnProperty.call(this._routes_, key)) {
        const route = this._routes_[key]
        if (route.match(path)) {
          result = route
          break
        }
      }
    }
    this.start(result, complete)
  },

  /**
   * @param {'hashchange' | string | ((run: (path: string) => void) => void)} callback
   * @returns {this}
   */
  listen(callback) {
    const handler =
      typeof callback === 'string' && typeof listener[callback] === 'function'
        ? listener[callback]
        : /** @type {(run: (path: string) => void) => void} */ (callback)

    handler(
      (function (that) {
        return function (path) {
          that.find(path, true)
        }
      })(this),
    )
    return this
  },
})
