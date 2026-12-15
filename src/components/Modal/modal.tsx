import { useContext, useEffect, useState } from "react";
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
      bodyStyle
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
          <div className={`cx-container-modal__content${header ? ' cx-container-modal__content--has-header' : ''}${contentClassNames ? ` ${contentClassNames}` : ''}`} style={{...(contentStyle || {}), ...(maxWidth ? {maxWidth: maxWidth} : {})}}>
            <button className={`cx-button--close${forceAction ? ' cx-hidden' : ''}`} onClick={closeModal}></button>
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
