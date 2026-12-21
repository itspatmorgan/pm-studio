import { createContext, useContext, type AnchorHTMLAttributes, type ComponentType, type ReactNode } from 'react';

// What UADS needs from wherever it runs, so it imports nothing from a host: how a link moves between pages, and where a popup
// attaches. A site needs no provider: links are plain anchors and popups attach to document.body. Studio fills both with its own
// (the prototype's Link and the themed portal container), so pages and popups stay inside the prototype and its theme.

type UadsLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { /** Where it goes: a site path, or a page in the host. */ to: string };
type UadsLink = ComponentType<UadsLinkProps>;

const PlainLink: UadsLink = ({ to, ...props }) => <a href={to} {...props} />;

type UadsHost = { link: UadsLink; portal: HTMLElement | null };
const HostContext = createContext<UadsHost>({ link: PlainLink, portal: null });

type UadsProviderProps = {
  /** The link pages use to move between each other. Defaults to an anchor. */
  link?: UadsLink;
  /** The element popups (tooltips, glosses, the dialog a figure opens) attach to. Defaults to document.body. */
  portal?: HTMLElement | null;
  children: ReactNode;
};

function UadsProvider({ link = PlainLink, portal = null, children }: UadsProviderProps) {
  return <HostContext.Provider value={{ link, portal }}>{children}</HostContext.Provider>;
}

/** The host's link component. */
const useLink = () => useContext(HostContext).link;
/** The element popups attach to; undefined means document.body. Base UI reads a null container as one still to come and opens
 *  nothing, so a host with none gives undefined. */
const usePortal = () => useContext(HostContext).portal ?? undefined;

export { UadsProvider, useLink, usePortal, type UadsLink, type UadsLinkProps, type UadsProviderProps };
