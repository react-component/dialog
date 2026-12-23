import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import Dialog from '../src';

// The utility returns the same test ID for every portal. Use distinct IDs as in production.
jest.mock('@rc-component/util', () => ({
  ...jest.requireActual('@rc-component/util'),
  useId: jest.requireActual('react').useId,
}));

describe('Escape with forceRender', () => {
  it('keeps a hidden force-rendered dialog out of Escape handling', () => {
    const onClose = jest.fn();
    const { getByText, rerender } = render(
      <Dialog forceRender visible={false} onClose={onClose}>
        Preloaded
      </Dialog>,
    );
    expect(getByText('Preloaded')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    rerender(<Dialog forceRender visible onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(<Dialog forceRender visible={false} onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('allows Escape to reach a visible sibling before a preloaded dialog', () => {
    const onClose = jest.fn();
    const onHiddenClose = jest.fn();
    render(
      <>
        <Dialog visible onClose={onClose} />
        <Dialog forceRender visible={false} onClose={onHiddenClose} />
      </>,
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onHiddenClose).not.toHaveBeenCalled();
  });
});
