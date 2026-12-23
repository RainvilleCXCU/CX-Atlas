// Allows access to the modal state with useContext
import { Dispatch, SetStateAction, createContext } from "react";

/**
 *  Show Details 
 */
interface IisModalOpenContext {
  isModalOpen: boolean;
  setIsModalOpen: Dispatch<SetStateAction<boolean>>;
}
export const isModalOpenValue: IisModalOpenContext = {
    isModalOpen: false,
    setIsModalOpen: () => false
}
export const isModalOpenContext = createContext<IisModalOpenContext>(isModalOpenValue);
/**
 * Modal Settings and content
 */
interface ModalContent {
    title?;
    titleClass?;
    copy?;
    copyClass?;
    centerText?;
    bodyTakeover?;
    continueLink?;
    continueText?;
    cancelText?;
    cancelUrl?;
    forceAction?;
    maxWidth?;
    html?;
    hideButtons?;
    component?;
    target?;
    children?;
    classNames?;
    // Optional extras used by the CX Modal block (ModalSource.tsx). When left
    // unset the modal renders exactly as it did before they existed.
    hideTitle?: boolean;
    contentStyle?: React.CSSProperties;
    contentClassNames?: string;
    // Replaces the cancel button's default classes when set.
    cancelClassNames?: string;
    // Full-width band above the body; padding then applies to the body.
    header?: React.ReactNode;
    bodyStyle?: React.CSSProperties;
    // Dialog keyboard support: moves focus into the modal on open, keeps Tab
    // inside it, closes on Escape and returns focus to the opener on close.
    manageFocus?: boolean;
  }
  interface IModalContentContext {
    modalContent: ModalContent;
    setModalContent: Dispatch<SetStateAction<ModalContent>>;
  }
  export const ModalContentDefaultValue: IModalContentContext = {
    modalContent: {},
    setModalContent: () => false
  }
  export const modalContentContext = createContext<IModalContentContext>(ModalContentDefaultValue);