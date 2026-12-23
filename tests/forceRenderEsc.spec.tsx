import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import Dialog from '../src';

// Give siblings distinct IDs for both Portal 2.1's direct import and the util re-export.
jest.mock('@rc-component/util/lib/hooks/useId', () => ({
  ...jest.requireActual('@rc-component/util/lib/hooks/useId'),
  __esModule: true,
  default: jest.requireActual('react').useId,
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
