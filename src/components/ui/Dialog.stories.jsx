import { useState } from "react";
import useModal from "../../hooks/useModal.js";
import { Dialog } from "./Dialog.jsx";
import { Button, DialogButtons } from "./Button.jsx";

function Leave() {
  const [open, setOpen] = useState(true);
  const [ref, onBackdrop] = useModal(open, () => setOpen(false));
  return <><Button variant="secondary" onClick={() => setOpen(true)}>Open again</Button>
    <Dialog aria-labelledby="d-title" ref={ref} onClick={onBackdrop}>
      <p className="ad-title" id="d-title" tabIndex="-1" data-autofocus>Leave the quiz?</p><p className="ad-text">Your answers so far won't be saved.</p>
      <DialogButtons><Button variant="secondary" onClick={() => setOpen(false)}>Keep going</Button><Button onClick={() => setOpen(false)}>Leave quiz</Button></DialogButtons></Dialog></>;
}

export default {
  title: "Core components/Dialog",
  component: Dialog,
  parameters: { sheet: "quiz", bodyClass: "quiz-page", frame: "none", docs: { description: { component: "A centred dialog over the dimmed page: a title, a line, and two buttons. Closes with Esc or a tap outside." } } },
};

export const LeaveTheQuiz = { name: "Leave the quiz?", render: () => <Leave /> };
