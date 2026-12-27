import { clsx } from 'clsx';
import { isReactRenderable, pickAttrs, useComposeRef, useLockFocus } from '@rc-component/util';
import React, { useMemo, useRef } from 'react';
import { RefContext } from '../../context';
import type { IDialogPropTypes } from '../../IDialogPropTypes';
import MemoChildren from './MemoChildren';

export interface PanelProps extends Omit<IDialogPropTypes, 'getOpenCount'> {
  prefixCls: string;
  ariaId?: string;
  onMouseDown?: React.MouseEventHandler;
  onMouseUp?: React.MouseEventHandler;
  holderRef?: React.Ref<HTMLDivElement>;
  /** Used for focus lock. When true and open, focus will lock into the panel */
  isFixedPos?: boolean;
}

export type PanelRef = {
  focus: () => void;
};

const Panel = React.forwardRef<PanelRef, PanelProps>((props, ref) => {
  const {
    prefixCls,
    className,
    style,
    title,
    ariaId,
    footer,
    closable,
    closeIcon,
    onClose,
    children,
    bodyStyle,
    bodyProps,
    modalRender,
    onMouseDown,
    onMouseUp,
    holderRef,
    visible,
    forceRender,
    width,
    height,
    classNames: modalClassNames,
    styles: modalStyles,
    isFixedPos,
    focusTrap,
  } = props;

  // ================================= Refs =================================
  const { panel: panelRef } = React.useContext(RefContext);
  const internalRef = useRef<HTMLDivElement>(null);
  const mergedRef = useComposeRef(holderRef, panelRef, internalRef);

  const [ignoreElement] = useLockFocus(
    visible && isFixedPos && focusTrap !== false,
    () => internalRef.current,
  );

  React.useImperativeHandle(ref, () => ({
    focus: () => {
      internalRef.current?.focus({ preventScroll: true });
    },
  }));

  // ================================ Style =================================
  const contentStyle: React.CSSProperties = {};

  if (width !== undefined) {
    contentStyle.width = width;
  }
  if (height !== undefined) {
    contentStyle.height = height;
  }
  // ================================ Render ================================
  const hasFooter = isReactRenderable(footer);
  const hasTitle = isReactRenderable(title);

  const footerNode = hasFooter ? (
    <div
      className={clsx(`${prefixCls}-footer`, modalClassNames?.footer)}
      style={{ ...modalStyles?.footer }}
    >
      {footer}
    </div>
  ) : null;

  const headerNode = hasTitle ? (
    <div
      className={clsx(`${prefixCls}-header`, modalClassNames?.header)}
      style={{ ...modalStyles?.header }}
    >
      <div
        className={clsx(`${prefixCls}-title`, modalClassNames?.title)}
        id={ariaId}
        // The title labels the dialog (`aria-labelledby`) and is also exposed as a heading so
        // assistive technologies can list and navigate to it (WCAG 1.3.1). `role` keeps the
        // DOM and the class names unchanged for existing styles.
        role="heading"
        aria-level={2}
        style={{ ...modalStyles?.title }}
      >
        {title}
      </div>
    </div>
  ) : null;

  const closableObj = useMemo(() => {
    const options = typeof closable === 'object' && closable !== null ? closable : {};
    const defaultIcon = closeIcon ?? <span className={`${prefixCls}-close-x`} />;
    return {
      ...options,
      closeIcon: options.closeIcon === undefined ? defaultIcon : options.closeIcon,
    };
  }, [closable, closeIcon, prefixCls]);

  const ariaProps = pickAttrs(closableObj, { aria: true, data: true });
  const closeBtnIsDisabled = typeof closable === 'object' && closable !== null && closable.disabled;

  const closerNode = closable ? (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      {...ariaProps}
      className={clsx(`${prefixCls}-close`, modalClassNames?.close)}
      disabled={closeBtnIsDisabled}
      style={modalStyles?.close}
    >
      {closableObj.closeIcon}
    </button>
  ) : null;

  const content = (
    <div
      className={clsx(`${prefixCls}-container`, modalClassNames?.container)}
      style={modalStyles?.container}
    >
      {closerNode}
      {headerNode}
      <div
        className={clsx(`${prefixCls}-body`, modalClassNames?.body)}
        style={{ ...bodyStyle, ...modalStyles?.body }}
        {...bodyProps}
      >
        {children}
      </div>
      {footerNode}
    </div>
  );

  return (
    <div
      key="dialog-element"
      role="dialog"
      aria-labelledby={hasTitle ? ariaId : null}
      aria-modal="true"
      ref={mergedRef}
      style={{ ...style, ...contentStyle }}
      className={clsx(prefixCls, className)}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      tabIndex={-1}
      onFocus={(e) => {
        ignoreElement(e.target);
      }}
    >
      <MemoChildren shouldUpdate={visible || forceRender}>
        {modalRender ? modalRender(content) : content}
      </MemoChildren>
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Panel.displayName = 'Panel';
}

export default Panel;
