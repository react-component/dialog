import Portal, { type PortalProps } from '@rc-component/portal';
import * as React from 'react';
import { RefContext } from './context';
import Dialog from './Dialog';
import type { IDialogPropTypes } from './IDialogPropTypes';

// fix issue #10656
/*
 * getContainer remarks
 * Custom container should not be return, because in the Portal component, it will remove the
 * return container element here, if the custom container is the only child of it's component,
 * like issue #10656, It will has a conflict with removeChild method in react-dom.
 * So here should add a child (div element) to custom container.
 * */

const DialogWrap: React.FC<IDialogPropTypes> = (props) => {
  const {
    visible,
    getContainer,
    forceRender,
    destroyOnHidden = false,
    afterClose,
    closable,
    panelRef,
    keyboard = true,
    scrollLock = true,
    onClose,
  } = props;
  const { scrollLock: _, ...restProps } = props;
  const [animatedVisible, setAnimatedVisible] = React.useState<boolean>(visible);
  const [preloaded, setPreloaded] = React.useState(false);

  const refContext = React.useMemo(() => ({ panel: panelRef }), [panelRef]);

  const onEsc: PortalProps['onEsc'] = ({ top, event }) => {
    if (visible && top && keyboard && !event.defaultPrevented) {
      event.stopPropagation();
      onClose?.(event);
      return;
    }
  };

  React.useEffect(() => {
    if (visible) {
      setAnimatedVisible(true);
    }
  }, [visible]);

  // With autoDestroy disabled the portal stays mounted after the first open.
  // Keeping it open just to pre-render would also keep it on the Escape stack.
  React.useEffect(() => {
    setPreloaded(!!forceRender);
  }, [forceRender]);

  // Destroy on close will remove wrapped div
  if (!forceRender && destroyOnHidden && !animatedVisible) {
    return null;
  }

  return (
    <RefContext.Provider value={refContext}>
      <Portal
        open={visible || animatedVisible || (forceRender && !preloaded)}
        onEsc={onEsc}
        autoDestroy={false}
        getContainer={getContainer}
        autoLock={scrollLock && (visible || animatedVisible)}
      >
        <Dialog
          {...restProps}
          destroyOnHidden={destroyOnHidden}
          afterClose={() => {
            const closableObj = closable && typeof closable === 'object' ? closable : {};
            const { afterClose: closableAfterClose } = closableObj || {};
            closableAfterClose?.();
            afterClose?.();
            setAnimatedVisible(false);
          }}
        />
      </Portal>
    </RefContext.Provider>
  );
};

if (process.env.NODE_ENV !== 'production') {
  DialogWrap.displayName = 'Dialog';
}

export default DialogWrap;
