import { useContext, useEffect, useRef } from "react";
import { isModalOpenContext, modalContentContext } from "./modalContext";

export interface Props {
  modalId: string;
  title?: string;
  maxWidth?: string;
  cancelText?: string;
  cancelClassNames?: string;
  contentStyle?: React.CSSProperties;
  contentClassNames?: string;
  header?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * With a header, padding belongs to the body below it (so the header can sit
 * flush with the modal's edges). Split padding-* out of the block's styles.
 */
function splitPadding(style?: React.CSSProperties) {
  const contentStyle: Record<string, unknown> = {};
  const bodyStyle: Record<string, unknown> = {};
  Object.entries(style || {}).forEach(([key, value]) => {
    (key.startsWith('padding') ? bodyStyle : contentStyle)[key] = value;
  });
  return { contentStyle: contentStyle as React.CSSProperties, bodyStyle: bodyStyle as React.CSSProperties };
}

/**
 * Content source for the CX Modal ACF block (acf-blocks/modal in the CXCU
 * theme). lib/parser.js renders one of these for every `[data-modal-id]`
 * wrapper, passing the block's inner blocks (already parsed, so links/buttons
 * inside keep their usual behaviour) as children.
 *
 * It renders nothing in place. Instead it listens for clicks on any link whose
 * href points at "#<modalId>" on the current page — e.g. a CX button block with
 * URL "#fee-details" — and opens the shared <Modal /> with its content, through
 * the same context the hard-coded modals use.
 *
 * The listener runs in the capture phase, like GlobalMantlLinkHandler, so it
 * fires before next/link or the parser's own anchor handling. It only acts on
 * links that target this modal's id, so all other links are untouched.
 */
function ModalSource({
  modalId,
  title,
  maxWidth,
  cancelText,
  cancelClassNames,
  contentStyle,
  contentClassNames,
  header,
  children,
}: Props): null {
  const { setIsModalOpen } = useContext(isModalOpenContext);
  const { setModalContent } = useContext(modalContentContext);

  // Keep the latest props in a ref so the document listener (registered once
  // per id) always opens the current content.
  const latest = useRef({ title, maxWidth, cancelText, cancelClassNames, contentStyle, contentClassNames, header, children, setIsModalOpen, setModalContent });
  useEffect(() => {
    latest.current = { title, maxWidth, cancelText, cancelClassNames, contentStyle, contentClassNames, header, children, setIsModalOpen, setModalContent };
  });

  useEffect(() => {
    if (!modalId) return;

    const openModal = () => {
      const p = latest.current;
      const styles = p.header
        ? splitPadding(p.contentStyle)
        : { contentStyle: p.contentStyle, bodyStyle: undefined };
      p.setModalContent({
        title: p.title || undefined,
        hideTitle: !p.title,
        copy: null,
        html: '',
        component: <>{p.children}</>,
        hideButtons: !p.cancelText,
        cancelText: p.cancelText || null,
        cancelClassNames: p.cancelClassNames || undefined,
        continueLink: null,
        maxWidth: p.maxWidth || null,
        contentStyle: styles.contentStyle,
        contentClassNames: p.contentClassNames,
        header: p.header || undefined,
        bodyStyle: styles.bodyStyle,
      });
      p.setIsModalOpen(true);
    };

    const targetsThisModal = (anchor: HTMLAnchorElement): boolean => {
      const rawHref = anchor.getAttribute('href');
      if (!rawHref || !rawHref.includes('#')) return false;
      // Content-toggle links also use #hash hrefs; never take those over.
      if (anchor.classList.contains('cx-toggle-content__toggler')) return false;

      const url = new URL(anchor.href, window.location.href);
      let hash = url.hash.slice(1);
      try { hash = decodeURIComponent(hash); } catch { /* keep raw */ }
      if (hash !== modalId) return false;

      // Only links to this page ("#id" or "/this-page/#id") open the modal.
      const normalise = (path: string) => path.replace(/\/+$/, '');
      return url.origin === window.location.origin
        && normalise(url.pathname) === normalise(window.location.pathname);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || !targetsThisModal(anchor)) return;

      e.preventDefault();
      e.stopPropagation();
      openModal();
    };

    document.addEventListener('click', handleClick, true);

    // Deep link: arriving at /page/#fee-details opens that modal.
    let currentHash = window.location.hash.slice(1);
    try { currentHash = decodeURIComponent(currentHash); } catch { /* keep raw */ }
    if (currentHash === modalId) {
      openModal();
    }

    return () => document.removeEventListener('click', handleClick, true);
  }, [modalId]);

  return null;
}

export default ModalSource;
