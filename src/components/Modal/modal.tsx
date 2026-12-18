import { useContext, useEffect, useRef, useState } from "react";
import { isModalOpenContext, modalContentContext } from "./modalContext";
import { parseHtml } from "lib/parser";
import { whitelistRegex } from "utils/urlParser";
import Link from "next/link";

export interface Props {
//   title?;
//   copy?;
//   continueLink?;
//   continueText?;
//   cancelText?;
  children?;
  classNames?;
}

function Modal({
//   title = 'Title',
//   copy = 'Copy',
//   continueLink,
//   continueText = "Continue",
//   cancelText = "Cancel",
  children = <></>,
  classNames = "",
}: Props): React.JSX.Element {
  const { isModalOpen, setIsModalOpen } = useContext(isModalOpenContext);
  const { modalContent, setModalContent } = useContext(modalContentContext);
  const [ headerHeight, setHeaderHeight ] = useState(0);
  const closeModal = () => {
    setIsModalOpen(false);
    return true;
  };
  const {
      title,
      titleClass,
      copy,
      copyClass,
      continueLink,
      continueText,
      target,
      bodyTakeover,
      cancelText,
      cancelUrl,
      forceAction,
      maxWidth,
      centerText,
      html,
      hideButtons,
      component,
      hideTitle,
      contentStyle,
      contentClassNames,
      cancelClassNames,
      header,
      bodyStyle,
      manageFocus
  } = modalContent || {
    title: 'Title',
    titelClass: '',
    copy: 'Copy',
    copyClass: '',
    continueLink: null,
    continueText: "Continue",
    cancelText: "Cancel",
    bodyTakeover: false,
    cancelUrl: null,
    centerText: false,
    forceAction: false,
    maxWidth: null,
    target: '_blank',
    html: '',
    hideButtons: false,
    component: <></>
  }

  useEffect(() => {
    setHeaderHeight(document.querySelector('.cx-header').clientHeight);
    isModalOpen && bodyTakeover ? document.querySelector('#page.container.site').classList.add('cx-hidden') : document.querySelector('#page.container.site').classList.remove('cx-hidden');
  })

  // Modal only mounts while open (see the `{isModalOpen && modalContent && <Modal />}`
  // guard around it on every page), so locking scroll for the component's whole
  // mount/unmount lifetime — rather than keying off `isModalOpen` itself — is what
  // reliably unlocks it again on close. This targets <html>, not <body>: the
  // genesis reset (_style.scss) puts `overflow-y: scroll` on html, so html is
  // the element that actually scrolls the page.
  useEffect(() => {
    document.documentElement.classList.add('cx-modal-open');
    return () => document.documentElement.classList.remove('cx-modal-open');
  }, [])

  // Keyboard support for dialogs that opt in (the CX Modal block sets
  // manageFocus). Modals that don't set it behave exactly as before.
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!manageFocus) return;
    const content = contentRef.current;
    if (!content) return;
    const opener = document.activeElement as HTMLElement | null;

    const focusables = () =>
      Array.from(content.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
      )).filter((el) => el.getClientRects().length > 0 && !el.closest('[hidden], [inert]'));

    // Name the dialog after its first heading, if it has one.
    const heading = content.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6');
    if (heading) {
      if (!heading.id) heading.id = `cx-modal-title-${Math.random().toString(36).slice(2, 8)}`;
      content.setAttribute('aria-labelledby', heading.id);
    }

    (focusables()[0] || content).focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsModalOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        content.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !content.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !content.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      // The modal unmounts on close: send focus back to whatever opened it.
      if (opener && opener !== document.body && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [manageFocus, setIsModalOpen]);

  const body = (
      <span>
        {!hideTitle && (
          <h3 className={`no-margin--top${centerText ? ' center' : ''}${titleClass ? ` ${titleClass}` : ''}`}>{title}</h3>
        )}
        {copy && 
          <p className={copyClass ? `${copyClass}` : ''}>{copy}</p>
        }
        {html && 
          parseHtml(html)
        }
        {component && component}
        {!hideButtons && (  
          <div className="cx-container-modal__buttons">
            {cancelText && (
              <Link
                href={cancelUrl ?? '#'}
                onClick={(e) => {
                  // With no cancelUrl the href is just "#": close without
                  // following it, so the page doesn't jump to the top.
                  if (!cancelUrl) e.preventDefault();
                  closeModal();
                }}
                className={cancelClassNames || "cx-button cx-button--outlined cx-button--compact cx-button--fullwidth"}
              >
                {cancelText}
              </Link>
            )}
            {continueLink && whitelistRegex.test(continueLink) === false && continueLink[0] !== '/' && continueLink[0] !== '#' && (
              <a
                href={continueLink}
                onClick={closeModal}
                target={target}
                className="cx-button cx-button--compact cx-button--fullwidth"
              >
                {continueText}
              </a>
            )}
            {continueLink && whitelistRegex.test(continueLink) == true && (
              <Link
                href={continueLink}
                onClick={closeModal}
                target={target}
                className="cx-button cx-button--compact cx-button--fullwidth"
              >
                {continueText}
              </Link>
            )}
          </div>
        )}
      </span>
  );

  return (
    <>
        <div style={bodyTakeover ? {top: headerHeight} : {}} className={`cx-container-modal--force-close${isModalOpen ? '' : ' cx-modal__hidden'} cx-container-modal${bodyTakeover ? '--bodytakeover' : '--fixed'}`}>
          <div className={`cx-container-modal__modal-bg ${bodyTakeover ? ' cx-hidden' : ''}`} onClick={forceAction ? closeModal : () => {}}></div>
          <div
            ref={contentRef}
            {...(manageFocus ? { role: 'dialog', 'aria-modal': true, tabIndex: -1 } : {})}
            className={`cx-container-modal__content${header ? ' cx-container-modal__content--has-header' : ''}${contentClassNames ? ` ${contentClassNames}` : ''}`} style={{...(contentStyle || {}), ...(maxWidth ? {maxWidth: maxWidth} : {})}}>
            <button className={`cx-button--close${forceAction ? ' cx-hidden' : ''}`} onClick={closeModal} {...(manageFocus ? { 'aria-label': 'Close', type: 'button' as const } : {})}></button>
            {header ? (
              <>
                {header}
                <div className="cx-container-modal__body" style={bodyStyle}>{body}</div>
              </>
            ) : body}
          </div>
        </div>
    </>
      )
}

export default Modal;
