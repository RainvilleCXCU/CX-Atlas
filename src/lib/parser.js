import dynamic from "next/dynamic";
import parse, { domToReact, attributesToProps } from "html-react-parser";
import Link from "next/link";
import { css } from '@emotion/css';
import Image from 'next/image';

import EqualHeightContainer  from "components/Blocks/EqualHeight";
import Container from "components/Blocks/Container";
import { getQueryVariable } from "./routing";
import Conditional from "components/Blocks/Conditional";
import BusinessDetails from "components/Business/BusinessDetails";
import Accordion from "components/Accordion/Accordion";
import { trackMember } from "utils/tracking";

const Vimeo = dynamic(() => import("components/Video/vimeo"), {ssr: false});
const Step = dynamic(() => import("components/Steps/Step"), {ssr: false});
// ExternalLinks/links.tsx imports Products/Member.tsx, which imports
// parseHtml from this file to render admin-authored widget content — a
// static import here would close that into a cycle. Dynamic import defers
// resolution past this module's own synchronous setup, breaking the cycle.
const ExternalLink = dynamic(() => import("components/ExternalLinks/links"));
import MarketingCloudForm from "components/Salesforce/cloudpage";
import SwiperContainer from "components/Blocks/MobileScroll";
import ProductFinder from "components/ProductFinder/finder";
const AppLinks = dynamic(() => import("components/Device/AppLinks"), {ssr: false});
// import AppLinks from "components/Device/AppLinks";
import Address from "components/Map/address";
import MBHIPRO from "components/Hours/MBHIPRO";
import MLButton from "components/Buttons/ML";
import ReadMore from "components/common/readmore";
import CTABar from "components/CTABar/ctabar";
import { Suspense } from "react";
// import ToggleContent from "components/ContentToggle/Content";
// import ToggleContentLink from "components/ContentToggle/ContentToggleLink";
// import ToggleContentSelect from "components/ContentToggle/ContentToggleSelect";
const ToggleContent = dynamic(() => import("components/ContentToggle/Content"), {ssr: true});
const ToggleContentLink = dynamic(() => import("components/ContentToggle/ContentToggleLink"), {ssr: true});
const ToggleContentSelect = dynamic(() => import("components/ContentToggle/ContentToggleSelect"), {ssr: true});
const FAQ = dynamic(() => import("components/FAQs/faq"));
const Form = dynamic(() => import("components/Forms/Form"));
const DataTracComparison = dynamic(() => import("components/Datatrac/Comparison"));
const DataTracBarComparison = dynamic(() => import("components/Datatrac/BarComparison"), {ssr: true});
const Disclosure = dynamic(() => import("components/Disclosure/Disclosure"), {ssr: true});
const LinkLibrary = dynamic(() => import ("components/LinkLibrary/LinkLibrary"), {ssr: false});
const Chat = dynamic(() => import ("components/Chat/cisco"), {ssr: false});
const NiceChat = dynamic(() => import ("components/Chat/nice"), {ssr: false});
const Calculator = dynamic(() => import("components/Calculator/Calculator"), {ssr: false});
const CXCalc = dynamic(() => import("components/Calculator/CXCalculator"), {ssr: false});
const CXCalcResults = dynamic(() => import("components/Calculator/CXCalculatorResults"), {ssr: false});
const DynamicRateTableInput = dynamic(() => import("components/Calculator/DynamicRateTableInput"), {ssr: false});
const DynamicRateTable = dynamic(() => import("components/Calculator/DynamicRateTable"), {ssr: false});
const DynamicProductCalculatorInput = dynamic(() => import("components/Dynamic Product Calculator Input/DynamicProductCalculatorInput"), {ssr: false});
const DynamicProductCalculatorOutput = dynamic(() => import("components/Dynamic Product Calculator Output/DynamicProductCalculatorOutput"), {ssr: true});
const SliderCalculator = dynamic(() => import("components/SliderCalculator/SliderCalculator"), {ssr: true});
const Scheduler = dynamic(() => import("components/Salesforce/scheduler"), {ssr: true});
const Tooltip = dynamic(() => import("components/Tooltip/Tooltip"), {ssr: false});
const CXBio = dynamic(() => import("components/CXBio/Bio"), {ssr: false});
const Confetti = dynamic(() => import("components/Confetti/Confetti"), {ssr: false});
const ProductCard = dynamic(() => import("components/ProductCard/ProductCard"), {ssr: false});
const ModalSource = dynamic(() => import("components/Modal/ModalSource"), {ssr: false});

const findChildren = (element, att, value) => {
    let children = [];
    const isChild = (child, att, value) => {
        if(child?.attribs?.[att] !== undefined && value === '' || child?.attribs?.[att] !== undefined && child?.attribs?.[att].includes(value)) {
            children.push(child);
        } 
        child.children && child.children.forEach(el => {
            isChild(el, att, value);
        });
    }
    isChild(element, att, value);
    return children;
}
const whitelistRegex = new RegExp(`(.local)|(wpenginepowered.)|(wpengine.com)|(connexuscu.org)|(mortgagewebcenter)|(meridianlink)|(loanspq)|(mantl.com)|(alkamitech.com)|(myworkdayjobs)|(issuu)|(az1.qualtrics)|(docusign)|(billerpayments)|(tel:)|(mailto:)|(javascript:)`, "i");

export const parseHtml = (html) => {
        const options = {
        trim: false,
        htmlparser2: {
            lowerCaseTags: false,
        },
        // library: require('preact'),
        replace: (element) => {
            const cookies = { referralsource: typeof document !== 'undefined' ? document.cookie.split('; ').find(row => row.startsWith('referralsource='))?.split('=')[1] || '' : '' };
            
            
            // return;
            let { name, attribs, children } = element;
            if(attribs?.style) {
                attribs = {
                    ...attribs,
                    css: css`${attribs.style}`
                }
            }
            // Skip none block elements
            if(name !== 'a' && name !== 'div' && name !== 'span' && name !== 'button' && name !== 'p' && name !== 'h3' && name !== 'table' && name !== 'img' && name !== 'select') {
                return;
            }
            // ML Referral Source
            else if(name === 'a' && !attribs?.class?.includes('cx-mlskip') && (attribs?.href?.includes('mantl.com') || attribs?.href?.includes('mantl-uat') || attribs?.href?.includes('open.connexuscu.org') || attribs?.href?.includes('loanspq') || attribs?.href?.includes('meridianlink.com'))) {
                let href = attribs.href;
                const mantlReferral = process.env.NEXT_PUBLIC_MANTL_REFERRAL || 'utm_source';
                const linkSource = attribs?.href?.includes('mantl.com') || attribs?.href.includes('open.connexuscu.org') || attribs?.href?.includes('mantl-uat') ? 'mantl' : attribs?.href?.includes('loanspq') || attribs?.href?.includes('meridianlink.com') ? 'meridianlink' : '';
                const referrerParam = (linkSource == 'mantl') ? mantlReferral : 'referrersource';
                if(cookies?.referralsource && cookies?.referralsource !== ''){
                    const currDestReferral = getQueryVariable('referralsource', attribs?.href);
                    if (currDestReferral) {
                        if(linkSource === 'mantl') {
                            href = attribs?.href.replace('referralsource=' + currDestReferral, referrerParam + '=' + cookies?.referralsource);
                        } else if(linkSource === 'meridianlink') {
                            href = attribs?.href.replace(currDestReferral, cookies?.referralsource);
                        }
                    } else {
                        if (attribs?.href.includes('?')) {
                            if(linkSource === 'mantl') {
                                href = `${attribs?.href}&${referrerParam}=${cookies?.referralsource}`;
                            } else if(linkSource === 'meridianlink') {
                                href = `${attribs?.href}&referralsource=${cookies?.referralsource}`;
                            }
                        } else {
                            if(linkSource === 'mantl') {
                                href = `${attribs?.href}?${referrerParam}=${cookies?.referralsource}`;
                            } else if(linkSource === 'meridianlink') {
                                href = `${attribs?.href}?referralsource=${cookies?.referralsource}`;
                            }
                        }
                    }
                }
                if(linkSource === 'mantl' && !attribs?.href?.includes('applicationType=mantl')) {
                    console.log('The mantl link is missing the applicationType=mantl parameter. Please add this to the link in order for the referral source to be passed correctly.');
                    href = href.replace('referralsource', mantlReferral);
                } else {
                    console.log('Not Mantl link, no need to check for applicationType=mantl parameter.');
                }
                return (
                    <MLButton href={href} classNames={attribs?.class} target={attribs?.targets}>{domToReact(children, options)}</MLButton>
                )
            }
            else if(name === 'a' && attribs?.href?.includes('applicationType=mantl')) {
                return (
                    <ExternalLink ariaLabel={attribs?.['aria-label']} href={attribs?.href} classNames={attribs?.class}>{domToReact(children, options)}</ExternalLink>
                )
            }
            else if(name === 'a' && attribs?.href?.includes('/mdr')) {
                return (
                    <ExternalLink ariaLabel={attribs?.['aria-label']} href={attribs?.href} classNames={attribs?.class}>{domToReact(children, options)}</ExternalLink>
                )
            }
            // Cisco Chat Button
            else if(name === 'a' && attribs?.class?.includes('chat_bubble')) {
                return (
                    <Chat className={attribs.class}>{domToReact(children, options)}</Chat>
                )
            }
            else if(name === 'a' && attribs?.class?.includes('nice_chat')) {
                return (
                    <NiceChat className={attribs.class}>{domToReact(children, options)}</NiceChat>
                )
            }
            else if(name === 'a' && whitelistRegex.test(attribs?.href) === false && attribs?.href[0] !== '/' && attribs?.href[0] !== '#') {
                return (
                    <ExternalLink ariaLabel={attribs?.['aria-label']} href={attribs?.href} classNames={attribs?.class}>{domToReact(children, options)}</ExternalLink>
                )
            }
            // Content Toggle Link
            else if(name === 'a' && attribs?.class?.includes('cx-toggle-content__toggler')) {
                return (
                    <ToggleContentLink attribs={attribs}>{domToReact(children, options)}</ToggleContentLink>
                )
            }
            // Internal Link
            else if (name === "a") {    
                const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
                if((attribs?.href.includes('#') && attribs?.href.split('#')[0] == pathname) || attribs?.href.startsWith('#')) {
                    let href = `#${attribs?.href.split('#')[1]}`;
                    delete attribs?.href;
                    return (
                        <a href={href} {...attribs} onClick={ attribs?.class?.includes('track-member') && trackMember}>{domToReact(children, options)}</a>
                    );
                }  
                return (
                    <Link {...attributesToProps(attribs)} onClick={ attribs?.class?.includes('track-member') && trackMember}>{domToReact(children, options)}</Link>
                );
            }
            else if (name === 'img') {
                <Image priority={true} {...attributesToProps(attribs)} />
            }

            // Responsive Table
            else if (name === 'table' && attribs?.class?.includes("tablepress-responsive")) {
                return (
                    <div className="cx-table--responsive"><table {...attributesToProps(attribs)}>{domToReact(children, options)}</table></div>
                )
            }

            // CX Modal block (acf/modal): content for the shared modal, opened by
            // any link to "#<data-modal-id>". Renders nothing in place.
            else if (name === 'div' && attribs?.['data-modal-id'] !== undefined) {
                // Optional header band, lifted out so the modal can render it
                // full-width above the body.
                const headerNode = children.find(c => c?.attribs?.['data-modal-header'] !== undefined);
                const bodyNodes = headerNode ? children.filter(c => c !== headerNode) : children;
                const extraClasses = (attribs?.class || '').split(/\s+/)
                    .filter(c => c && c !== 'cx-modal-source' && c !== 'wp-block-acf-modal')
                    .join(' ');
                return (
                    <ModalSource
                        modalId={attribs['data-modal-id']}
                        title={attribs?.['data-modal-title']}
                        maxWidth={attribs?.['data-modal-max-width']}
                        cancelText={attribs?.['data-modal-cancel-text']}
                        cancelClassNames={attribs?.['data-modal-cancel-class']}
                        contentStyle={attribs?.style ? attributesToProps({ style: attribs.style }).style : undefined}
                        contentClassNames={extraClasses}
                        header={headerNode ? domToReact([headerNode], options) : undefined}
                    >{domToReact(bodyNodes, options)}</ModalSource>
                )
            }

            // Block Container 
            else if (attribs?.class?.includes("gb-block-container")) {
                // console.log('Styles');
                // console.log(attribs)
                return (
                    <Container classNames={attribs.class} {...attributesToProps(attribs)}>
                        {domToReact(children, options)}
                    </Container>
                )
            }

            // Block Container 
            else if (attribs?.["data-acf-block"] && attribs?.["data-acf-block"] === 'cx-mobile-swiper') {
                // console.log('Styles');
                // console.log(attribs)
                return (
                    <SwiperContainer classNames={attribs.class} columns={findChildren(element, 'class', 'wp-block-column ').length} {...attributesToProps(attribs)}>
                        {domToReact(children, options)}
                    </SwiperContainer>
                )
            }

            // Equal Height
            else if (attribs?.['data-equal-height']) {
                return (
                    <EqualHeightContainer tagName={name} name={attribs['data-equal-height']} classNames={attribs.class} {...attributesToProps(attribs)}>{domToReact(children, options)}</EqualHeightContainer>
                )
            }
            else if (attribs?.class?.includes("cx-equal-height__")) {
                const classes = attribs?.class.split(' ');
                const heightClass = classes.filter(el => el.includes("cx-equal-height__"))[0];
                const equalName = heightClass.replace("cx-equal-height__", "");
                console.log(`Equal Height: ${equalName}`);
                return (
                    <EqualHeightContainer tagName={name} name={equalName} classNames={attribs.class} {...attributesToProps(attribs)}>{domToReact(children, options)}</EqualHeightContainer>
                )
            }

            // FAQ 
            else if(attribs?.class?.includes("ewd-ufaq-faq-div")) {
                const title  = domToReact(findChildren(element, 'data-faq-title', '')[0].children, options); 
                const content = domToReact(findChildren(element, 'data-faq-content', '')[0].children, options);
                return (
                    <FAQ id={`FAQ-${attribs?.['data-post_id']}`} title={title} content={content} />
                )
            }
            // GB Accordion
            else if(attribs?.class?.includes("gb-block-accordion") && !attribs?.['data-genesis-block']) {
                const contentChildren = findChildren(element, 'class', 'gb-accordion-text')[0]?.children;
                const title  = domToReact(findChildren(element, 'class', 'gb-accordion-title')[0].children, options);
                const content = contentChildren ? domToReact(contentChildren, options) : <></>;
                return (
                    <Accordion 
                        stayOpen={attribs?.['data-stay-open']}
                        startOpen={attribs?.['data-start-open']}
                        isOpen={attribs?.['data-isopen']}
                        title={title} 
                        content={content}
                        classNames={attribs?.class}
                    />
                )
            }
            // Step
            else if (attribs?.['data-acf-block'] && attribs?.['data-acf-block'] === 'step') {
                return (
                    <Step step={attribs?.['data-step-number']} lastStep={attribs?.['data-last-step']} route={attribs?.['data-svg-route']} heading={attribs?.['data-heading']} encodedContent={attribs?.['data-encoded-copy']}></Step>
                )
            }
            // DinkyTown Calc
            else if (attribs?.['data-calculator-name']) {
                return (
                    <Suspense fallback={<div>Loading...</div>}>
                        <div style={{minHeight: '500px'}}>
                            <Calculator calculatorName={attribs['data-calculator-name']}></Calculator>
                        </div>
                    </Suspense>
                )
            }
            // Content Toggle Link
            else if(attribs?.class?.includes('cx-toggle-content__select')) {
                return (
                    <ToggleContentSelect attribs={attribs}>{domToReact(children, options)}</ToggleContentSelect>
                )
            }
            // Product Finder
            else if(attribs?.['data-acf-block'] && attribs?.['data-acf-block'] === 'product-finder') {
                return (
                    <ProductFinder productData={attribs?.['data-product-data']} submitText={attribs?.['data-submit-text']} selectText={attribs?.['data-select-text']} attribs={attribs}>{domToReact(children, options)}</ProductFinder>
                )
            }

            // Hours Toggle
            else if(attribs?.class?.includes?.('mbhi-if-wrapper')) {
                return (
                    <MBHIPRO locationId={attribs?.['data-loc']} classNames={attribs?.class} code={attribs?.['data-code']}>{domToReact(children, options)}</MBHIPRO>
                )
            }
            
            // Content Toggle Link
            else if(attribs?.['data-genesis-block']) {
                if(attribs?.['data-genesis-block'] == 'accordion') {
                    return (
                        <Accordion
                            stayOpen={attribs?.['data-stay-open']}
                            startOpen={attribs?.['data-start-open']}
                            preHeading={attribs?.['data-pre-heading'] ?? ''}
                            title={attribs?.['data-encodedheading'] ? parseHtml(Buffer.from(attribs?.['data-encodedheading'], 'base64').toString()): ''}
                            classNames={attribs?.class}
                            borderStyle={attribs?.['data-border-style'] ? JSON.parse(attribs['data-border-style']) : undefined}
                            borderStyleOpen={attribs?.['data-border-style-open'] ? JSON.parse(attribs['data-border-style-open']) : undefined}
                            borderColorOpen={attribs?.['data-border-color-open'] ?? ''}
                            useTitleBackground={attribs?.['data-use-title-background'] === 'true'}
                            detailsBackground={attribs?.['data-details-background'] ?? ''}
                            id={attribs?.['data-accordion-id']}
                            contentBackground={attribs?.['data-content-background']}
                            accordionIconSrc={attribs?.['data-accordion-icon-src']}
                            accordionIconOpenSrc={attribs?.['data-accordion-icon-open-src']}
                            showDetailsText={attribs?.['data-show-details-text'] ?? ''}
                            hideDetailsText={attribs?.['data-hide-details-text'] ?? ''}
                            content={attribs?.['data-encodedcontent'] ? parseHtml(Buffer.from(attribs?.['data-encodedcontent'], 'base64').toString()): ''}
                        />
                    )
                }
            }

            else if(attribs?.['data-acf-block']) {
                if(attribs?.['data-acf-block'] == 'conditional') {
                    return (
                        <Conditional
                            condition={attribs?.['data-condition']}
                            comparison={attribs?.['data-comparison']}
                            comparisonKey={attribs?.['data-comparison-key']}
                            comparisonValue={attribs?.['data-comparison-value']}
                            isDefault={attribs?.['data-is-default']}
                        >{domToReact(children, options)}</Conditional>
                    )
                }
                if(attribs?.['data-acf-block'] == 'business-details') {
                    return (
                        <BusinessDetails
                            name={attribs?.['data-business-name']}
                        />
                    )
                }
                if(attribs?.['data-acf-block'] == 'app-links') {
                    const props = {
                        ...(attribs?.['data-apps-opening-text'] !== '' && {appOpeningText: attribs?.['data-apps-opening-text']}),
                        ...(attribs?.['data-show-qr-code'] && attribs?.['data-show-qr-code'] === 'true' ? {showQRCode: true} : {showQRCode: false}),
                        ...(attribs?.['data-qr-code-image'] && attribs?.['data-qr-code-image'] !== '' && {qrCode: attribs?.['data-qr-code-image']})

                    }
                    return (
                        <AppLinks {...props} />
                    )
                }
                if(attribs?.['data-acf-block'] == 'map') {
                    return (
                        <Address locationData={attribs?.['data-location-data']} getDirectionsText={attribs?.['data-directions-button-text']} showDirectionsButton={JSON.parse(attribs?.['data-show-button'])} />
                    )
                }
                if(attribs?.['data-acf-block'] == 'cx-readmore') {
                    return (
                        <ReadMore {...attributesToProps(attribs)}
                        devices={attribs?.['data-devices']}>{domToReact(children, options)}</ReadMore>
                    )
                }
                if(attribs?.['data-acf-block'] == 'cta-bar') {
                    return (
                        <CTABar id={attribs?.id} classNames={attribs?.class} animationSpeed={attribs?.['data-animation-speed']} disableDismiss={attribs?.['data-disable-dismiss'] === 'true' ? true : false}  position={attribs?.['data-position']} scrollDownEnterThreshold={attribs?.['data-scroll-down-enter-threshold']} scrollDownExitThreshold={attribs?.['data-scroll-down-exit-threshold']} scrollUpEnterThreshold={attribs?.['data-scroll-up-enter-threshold']} scrollUpExitThreshold={attribs?.['data-scroll-up-exit-threshold']} expandBottomSiblings={attribs?.['data-extend-bottom-siblings']} stayVisible={attribs?.['data-stay-sticky'] === 'true' ? true : false}>
                            {domToReact(children, options)}
                        </CTABar>
                    )
                }
            }
            // Toggle Content
            else if (attribs?.['data-toggle-content']) {
                return (
                    <ToggleContent device={attribs?.['data-toggle-device']} attribs={attribs}>{domToReact(children, options)}</ToggleContent>
                )
            }
            else if (attribs?.['data-vimeo-id']) {
                return (
                    <Vimeo id={attribs?.['data-vimeo-id']} />
                )
            }

            // Disclosures
            else if(attribs?.['data-name']?.includes('disclosures') || attribs?.class?.includes("disclosure_trigger")) {
                return (
                    <div {...attributesToProps(attribs)}><Disclosure>{domToReact(children, options)}</Disclosure></div>
                )
            }

            // CX Calculator Results
            else if(attribs?.class?.includes('cx-calculator-results')) {
                return (
                    <div {...attributesToProps(attribs)}><CXCalcResults>{domToReact(children, options)}</CXCalcResults></div>
                )
            } 

            // CX Calculator
            else if(attribs?.class?.includes('cx-calculator')) {
                return (
                    <div {...attributesToProps(attribs)}><CXCalc>{domToReact(children, options)}</CXCalc></div>
                )
            }
            
            // Dynamic Rate table calculator input
            else if(attribs?.class?.includes('dynamic-rate-table-input')) {
                return (
                    <div {...attributesToProps(attribs)}><DynamicRateTableInput>{domToReact(children, options)}</DynamicRateTableInput></div>
                )
            } 

            // Dynamic Rate table calculator table
            else if(attribs?.class?.includes('dynamic-rate-table-output')) {
                return (
                    <div {...attributesToProps(attribs)}><DynamicRateTable>{domToReact(children, options)}</DynamicRateTable></div>
                )
            }
            // Dynamic Product Calculator Input
            else if(attribs?.id?.includes('dynamic-product-calculator-input__checking')) {
                return (
                    <div {...attributesToProps(attribs)}><DynamicProductCalculatorInput>{domToReact(children, options)}</DynamicProductCalculatorInput></div>
                )
            } 
            // Dynamic Product Calculator Output
            else if(attribs?.id?.includes('dynamic-product-calculator-output__checking')) {
                return (
                    <div {...attributesToProps(attribs)}><DynamicProductCalculatorOutput>{domToReact(children, options)}</DynamicProductCalculatorOutput></div>
                )
            } 
            // Slider Calculator
            else if(attribs?.class?.includes('cx-slider-calculator')) {
                return (
                    <div {...attributesToProps(attribs)}><SliderCalculator>{domToReact(children, options)}</SliderCalculator></div>
                )
            } 

            // Datatrac
            else if (attribs?.['datatrac-wrapper']) {
                return ( 
                    <DataTracComparison performs={attribs?.['data-datatrac-perform']}>{domToReact(children, options)}</DataTracComparison>
                );
            }
            // Datatrac Bar Comparison
            else if(attribs?.class?.includes('rate_info__rate--bar')) {
                return (
                    <DataTracBarComparison {...attributesToProps(attribs)}>{domToReact(children, options)}</DataTracBarComparison>
                )
            }

            // Link Library
            else if(attribs?.['data-link-library-cats']) {
                return (
                    <LinkLibrary cat_ids={JSON.parse(attribs?.['data-link-library-cats'])} {...attributesToProps(attribs)}>{domToReact(children, options)}</LinkLibrary>
                )
            }
            else if(attribs?.['data-encoded-link-library-list']) {
                return (
                    <LinkLibrary slug={attribs?.['data-slug']} encodedList={JSON.parse(Buffer.from(attribs?.['data-encoded-link-library-list'], 'base64'))} {...attributesToProps(attribs)}>{domToReact(children, options)}</LinkLibrary>
                )
            }

            // Form
            else if(attribs?.class?.includes('nf-form-cont')) {
                return ( 
                    <Form id={attribs?.id.split('-')[2]} /> 
                );
            }

            // Salesforce Scheduler
            else if(attribs?.class?.includes('cx-scheduler')) {
                return (
                    <span {...attributesToProps(attribs)}>
                    <Scheduler
                        postSlug = {attribs['data-postslug']}
                        flowId = {attribs['data-flowid']}
                        appUrl = {attribs['data-appurl']}
                        viewMoreButton = {attribs['data-viewmorebutton']}
                        selectProductTypeText = {attribs['data-selectproducttypetext']}
                        selectSubjectText = {attribs['data-selectsubjecttext']}
                        selectResourceText = {attribs['data-selectresourcetext']}
                        anyResourceText = {attribs['data-anyresourcetext']}
                        reviewHeading = {attribs['data-reviewheading']}
                        resourceHeading = {attribs['data-resourceheading']}
                        resourcePageHeading = {attribs['data-resourcepageheading']}
                        scheduledTimeHeading = {attribs['data-scheduledtimeheading']}
                        finishText = {attribs['data-finishtext']}
                        finishImage = {attribs['data-finishimage']}
                        profileImage = {attribs['data-profileimage']}
                        salesforceDomain = {attribs['data-sf-domain']}
                    >{children}</Scheduler></span>
                )
            } 
            else if(attribs?.class?.includes('cx-saleforce-cp')) {
                return (
                    <MarketingCloudForm formUrl={attribs['data-page-url']} {...attributesToProps(attribs)} />
                )
            }
            // CX Bio
            else if(attribs?.class?.includes('cx-bio')) {
                return (
                    <CXBio>{domToReact(children, options)}</CXBio>
                )
            }
            // Tooltip
            else if(attribs?.class?.includes('tooltip')) {
                return (
                    <Tooltip attribs={attributesToProps(attribs)}>{domToReact(children, options)}</Tooltip>
                )
            } 
            // Confetti
            else if(attribs?.class?.includes('confetti')) {
                return (
                    <Confetti attribs={attributesToProps(attribs)}/>
                )
            }
            // Product Card
            else if(attribs?.class?.includes('product-card')) {
                return (
                    <ProductCard attribs={attributesToProps(attribs)}>{domToReact(children, options)}</ProductCard>
                )
            }

            else {
                return;
            }
        },
    }
    return parse(html, options);
};
