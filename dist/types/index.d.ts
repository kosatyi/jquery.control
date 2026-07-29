declare const jQuery: any;

declare function deparam(params: any, coerce: any, spaces: any): {};

declare function Class(): void;
declare class Class {
    _super(): void;
    instance(...args: any[]): any;
    proxy(fn: any): (...args: any[]) => any;
}
declare namespace Class {
    export { extend };
}
declare function createClass<TProto>(name: string, proto: TProto & ThisType<IClass & TProto>): TProto;
declare function createClass<TExtend, TProto>(name: string, extend: TExtend, proto: TProto & ThisType<IClass & TProto>): TExtend & TProto;
declare function getClass(name: string, data: Record<string, any>): Class;
type IClass = typeof Class;
declare function extend<T>(instance: T, name?: string): T & Class;

declare const UrlLocation: LocationHander;
declare function LocationHander(): void;
declare class LocationHander {
    callbacks: any[];
    prefix: string;
    type: string;
    event: string;
    initialize: boolean;
    url(url: any, replace: any): this;
    getSilence(): boolean;
    setSilence(value: any): this;
    normalize(url: any): string;
    assign(url: any, silence: any): this;
    replace(url: any, silence: any): this;
    route(route: any, silence: any): this;
    reload(): this;
    origin(): string;
    host(): string;
    href(): any;
    indexOf(str: any, index: any): boolean;
    part(index: any): any;
    query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
    path(value: any, replace: any, silence: any, ...args: any[]): any;
    json(value: any, replace: any, silence: any, ...args: any[]): any;
    bind(callback: any): void;
    changeHandler: any;
    unbind(callback: any): void;
    change(): this;
}

type IModel = typeof Model;
declare const Model: {
    forEach(object: any, callback: any, thisArg: any): void;
    init(data: any): void;
    extend(data: any): void;
    alt(prop: any, defaults: any): any;
    defer(): any;
    resolve(): any;
    attr(key: any, value: any, ...args: any[]): any;
    eachItem(args: any): any;
    each(...args: any[]): void;
    serialize(): any;
    stringify: () => string;
} & Class;
declare function getModel<T_1 extends string>(name: T_1, data?: object): any;
declare function createModel<TProto>(name: string, proto: TProto & ThisType<IModel & TProto>): IModel & TProto;
declare function createModel<TExtend, TProto>(name: string, extend: TExtend, proto: TProto & ThisType<IModel & TProto>): IModel & TExtend & TProto;

declare function cleanControls(force: any): void;
declare function createControl<TProto>(name: string, proto: TProto & ThisType<IControl & TProto>): IControl & TProto;
declare function createControl<TExtend, TProto>(name: string, extend: TExtend, proto: TProto & ThisType<IControl & TProto>): IControl & TProto & TExtend;
declare function initControl<T_1 extends string>(name: T_1, ...args: any[]): any & IControl;
declare const Control: {
    window: any;
    document: any;
    _addProxy_(f: any, s: any, p: any): any;
    _event_(type: any, params: any): any;
    init(element: any): void;
    pushInstance(): void;
    initElement(element: any): void;
    create(element: any): void;
    toArray(arr: any): any[];
    initBindings(): void;
    addBinding(args: any): void;
    proxy(fn: string | Function): Function;
    find(...args: any[]): any;
    el(tag: any, className: any, attrs: any): any;
    clearProxyCache(): void;
    bind(...args: any[]): any;
    unbind(...args: any[]): any;
    unbindAll(): any;
    on(...args: any[]): any;
    off(...args: any[]): any;
    trigger(name: any, ...args: any[]): any;
    delay(callback: any, time: any, ...args: any[]): any;
    clearDelayList(): true | undefined;
    destroy(): void;
    canBeDestroyed(): boolean;
} & Class;
type IControl = typeof Control;

declare namespace Router {
    function init(): void;
    function prepare(): void;
    function route(path: any): any;
    function use(path: any): any;
    function before(fn: any): typeof Class & {
        init(): void;
        prepare(): void;
        route(path: any): any;
        use(path: any): any;
        before(fn: any): typeof Class & any;
        after(fn: any): typeof Class & any;
        call(_context: any, request: any, response: any, next: any): void;
        apply(context: any, params: any): void;
        process(list: any, complete: any): void;
        start(route: any, complete: any): void;
        find(path: any, complete: any): void;
        listen(callback: any): typeof Class & any;
    };
    function after(fn: any): typeof Class & {
        init(): void;
        prepare(): void;
        route(path: any): any;
        use(path: any): any;
        before(fn: any): typeof Class & any;
        after(fn: any): typeof Class & any;
        call(_context: any, request: any, response: any, next: any): void;
        apply(context: any, params: any): void;
        process(list: any, complete: any): void;
        start(route: any, complete: any): void;
        find(path: any, complete: any): void;
        listen(callback: any): typeof Class & any;
    };
    function call(_context: any, request: any, response: any, next: any): void;
    function apply(context: any, params: any): void;
    function process(list: any, complete: any): void;
    function start(route: any, complete: any): void;
    function find(path: any, complete: any): void;
    function listen(callback: any): typeof Class & {
        init(): void;
        prepare(): void;
        route(path: any): any;
        use(path: any): any;
        before(fn: any): typeof Class & any;
        after(fn: any): typeof Class & any;
        call(_context: any, request: any, response: any, next: any): void;
        apply(context: any, params: any): void;
        process(list: any, complete: any): void;
        start(route: any, complete: any): void;
        find(path: any, complete: any): void;
        listen(callback: any): typeof Class & any;
    };
}

declare function pathToRegexp(path: any): RegExp;
declare function pathMatch(regexp: any, path: any): {} | boolean;

export { jQuery as $, Class, Control, Model, Router, UrlLocation, cleanControls, createClass, createControl, createModel, deparam, getClass, getModel, initControl, pathMatch, pathToRegexp };
