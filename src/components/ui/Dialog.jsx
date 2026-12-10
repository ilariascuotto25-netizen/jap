// A centred dialog over a dimmed page (Leave the quiz?, Sync). Open and close it with useModal: pass its ref and onBackdrop.
export const Dialog = ({ className, ref, children, ...rest }) => (
  <dialog className={"app-dialog" + (className ? " " + className : "")} ref={ref} {...rest}>{children}</dialog>
);
