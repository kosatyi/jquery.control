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
declare function createClass<T>(name: string, proto: T): typeof Class & {
    extend: typeof extend;
} & T;
declare function createClass<T>(name: string, extend: string | T, proto: T): typeof Class & {
    extend: <T_1>(instance: T_1, name?: string) => typeof Class & {
        extend: any;
    } & T_1;
} & T;
declare function getClass(name: string, data: Record<string, any>): Class;
declare function extend<T>(instance: T, name?: string): typeof Class & {
    extend: typeof extend;
} & T;

declare namespace UrlLocation {
    let prefix: string;
    let type: string;
    let event: string;
    let callbacks: never[];
    let initialize: boolean;
    function url(url: any, replace: any): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
    function getSilence(): boolean;
    function setSilence(value: any): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
    function normalize(url: any): string;
    function assign(url: any, silence: any): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
    function replace(url: any, silence: any): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
    function route(route: any, silence: any): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
    function reload(): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
    function origin(): string;
    function host(): string;
    function href(): any;
    function indexOf(str: any, index: any): boolean;
    function part(index: any): any;
    function query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
    function path(value: any, replace: any, silence: any, ...args: any[]): any;
    function json(value: any, replace: any, silence: any, ...args: any[]): any;
    function bind(callback: any): void;
    function unbind(callback: any): void;
    function change(): {
        prefix: string;
        type: string;
        event: string;
        callbacks: never[];
        initialize: boolean;
        url: (url: any, replace: any) => any;
        getSilence(): boolean;
        setSilence(value: any): any;
        normalize(url: any): string;
        assign(url: any, silence: any): any;
        replace(url: any, silence: any): any;
        route(route: any, silence: any): any;
        reload(): any;
        origin(): string;
        host(): string;
        href(): any;
        indexOf(str: any, index: any): boolean;
        part(index: any): any;
        query(value: any, replace: any, silence: any, ...args: any[]): {} | undefined;
        path(value: any, replace: any, silence: any, ...args: any[]): any;
        json(value: any, replace: any, silence: any, ...args: any[]): any;
        bind(callback: any): void;
        unbind(callback: any): void;
        change(): any;
    };
}

declare const Model: typeof Class & {
    extend: <T_1>(instance: T_1, name?: string) => typeof Class & {
        extend: any;
    } & T_1;
} & {
    forEach: any;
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
};
declare function getModel<T_1 extends string>(name: T_1, data?: object): any;
declare function createModel<T_1 extends Record<string, any>>(name: string, proto: T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
    forEach: any;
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
})): T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
    forEach: any;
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
});
declare function createModel<T_1 extends Record<string, any>>(name: string, extend: string | (T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
    forEach: any;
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
})), proto: T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
    forEach: any;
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
})): T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
    forEach: any;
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
});

declare function cleanControls(force: any): void;
declare function createControl<T_1 extends Record<string, any>>(name: string, proto: T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
})): T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
});
declare function createControl<T_1 extends Record<string, any>>(name: string, extend: string | (T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
})), proto: T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
})): T_1 & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
});
declare function initControl<T_1 extends string>(name: T_1, ...args: any[]): any & (typeof Class & {
    extend: <T_2>(instance: T_2, name?: string) => typeof Class & {
        extend: any;
    } & T_2;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
});
declare const Control: typeof Class & {
    extend: <T_1>(instance: T_1, name?: string) => typeof Class & {
        extend: any;
    } & T_1;
} & {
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
    el(tag: string, className?: string, attrs?: {
        [x: string]: string;
    }): any;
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
};

declare const Router: typeof Class & {
    extend: <T>(instance: T, name?: string) => typeof Class & {
        extend: any;
    } & T;
} & {
    init(): void;
    prepare(): void;
    route(path: any): any;
    use(path: any): any;
    before(fn: any): any;
    after(fn: any): any;
    call(_context: any, request: any, response: any, next: any): void;
    apply(context: any, params: any): void;
    process(list: any, complete: any): void;
    start(route: any, complete: any): void;
    find(path: any, complete: any): void;
    listen(callback: any): any;
};

declare function pathToRegexp(path: any): RegExp;
declare function pathMatch(regexp: any, path: any): {} | boolean;

export { jQuery as $, Class, Control, Model, Router, UrlLocation, cleanControls, createClass, createControl, createModel, deparam, getClass, getModel, initControl, pathMatch, pathToRegexp };
