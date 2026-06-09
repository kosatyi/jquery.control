import { jQuery } from './core/jquery.js'
import { pathToRegexp, pathMatch } from './core/utils.js'
import { Class, createClass, getClass } from './core/class.js'
import { getFormData, setFormData } from './core/form.js'
import { UrlLocation } from './core/location.js'
import { createModel, getModel, Model } from './core/model.js'
import { deparam } from './core/deparam.js'
import { Router } from './core/router.js'
import {
  cleanControls,
  Control,
  createControl,
  initControl,
  initControls,
} from './core/control.js'
//
jQuery.fn.setFormData = setFormData
jQuery.fn.getFormData = getFormData
jQuery.fn.initControls = function () {
  this.each(function (index, element) {
    initControls(element)
  })
}
//
export {
  jQuery as $,
  deparam,
  Class,
  UrlLocation,
  Model,
  Control,
  Router,
  pathToRegexp,
  pathMatch,
  createClass,
  getModel,
  getClass,
  cleanControls,
  createControl,
  createModel,
  initControl,
}
