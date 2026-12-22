// src/utils/lazyWithPreload.js
// React.lazy plus a preload() that, once resolved, makes the component render
// straight away instead of suspending. Used for the public pages: preloading
// the current page before the first render keeps the pre-rendered HTML on
// screen until React draws the same page, with no splash flashing in between.

import React, { lazy } from 'react';

const lazyWithPreload = (factory) => {
  let loaded = null;
  let pending = null;
  const load = () => {
    if (!pending) {
      pending = factory().then((module) => {
        loaded = module.default;
        return module;
      });
    }
    return pending;
  };
  const Lazy = lazy(load);
  const Component = (props) => (loaded ? React.createElement(loaded, props) : React.createElement(Lazy, props));
  Component.preload = load;
  return Component;
};

export default lazyWithPreload;
