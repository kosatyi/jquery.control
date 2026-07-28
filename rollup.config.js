import resolve from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import babel from '@rollup/plugin-babel'
import terser from '@rollup/plugin-terser'
import { dts } from 'rollup-plugin-dts'

const terserOptions = {
  mangle: {
    reserved: ['$'],
  },
  format: {
    comments: false,
  },
}

export default [
  {
    input: 'src/index.js',
    output: [
      {
        file: 'dist/esm/index.js',
        format: 'esm',
        exports: 'named',
      },
      {
        file: 'dist/cjs/index.js',
        format: 'cjs',
        exports: 'named',
      },
      {
        file: 'dist/umd/index.js',
        name: 'jqctrl',
        format: 'umd',
      },
      {
        file: 'dist/min/index.js',
        name: 'jqctrl',
        format: 'umd',
        sourcemap: true,
        plugins: [terser(terserOptions)],
      },
    ],
    plugins: [
      commonjs(),
      resolve({
        browser: true,
      }),
      babel({
        babelHelpers: 'bundled',
      }),
    ],
  },
  {
    input: 'src/index.js',
    output: {
      dir: 'dist/types',
      format: 'esm',
    },
    plugins: [dts({})],
  },
]
