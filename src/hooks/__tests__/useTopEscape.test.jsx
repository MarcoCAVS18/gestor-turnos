// Escape must close only the dialog on top (Live Mode: the finish dialog opens
// over the running session).

// No Testing Library in this project: React's own act + createRoot
/* eslint-disable testing-library/no-unnecessary-act */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { useTopEscape } from '../useTopEscape';

global.IS_REACT_ACT_ENVIRONMENT = true;

const Dialog = ({ onEscape, enabled }) => {
  useTopEscape(onEscape, enabled);
  return null;
};

const pressEscape = () => act(() => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
});

let root;
beforeEach(() => { root = createRoot(document.createElement('div')); });
afterEach(() => act(() => root.unmount()));

const render = ({ below, above, aboveEnabled = true }) => act(() => {
  root.render(
    <>
      {/* A new callback each render, as when the clock ticks */}
      <Dialog onEscape={() => below()} />
      {above && <Dialog onEscape={() => above()} enabled={aboveEnabled} />}
    </>
  );
});

test('only the top dialog closes, then the one underneath', () => {
  const below = jest.fn();
  const above = jest.fn();
  render({ below });
  render({ below, above });
  render({ below, above });
  pressEscape();
  expect(above).toHaveBeenCalledTimes(1);
  expect(below).not.toHaveBeenCalled();

  render({ below });
  pressEscape();
  expect(below).toHaveBeenCalledTimes(1);
});

test('a dialog that is saving ignores Escape and keeps it from the one underneath', () => {
  const below = jest.fn();
  const above = jest.fn();
  render({ below });
  render({ below, above, aboveEnabled: false });
  pressEscape();
  expect(above).not.toHaveBeenCalled();
  expect(below).not.toHaveBeenCalled();
});
