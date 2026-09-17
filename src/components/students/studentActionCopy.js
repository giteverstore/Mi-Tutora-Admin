// No "terminate"/delete action exists for students by design — students are
// never deleted, only deactivated/reactivated.
export const STUDENT_ACTION_COPY = {
  deactivate: {
    title: 'Deactivate this student?',
    description: 'The student profile will be hidden from active matching until reactivated. This does not delete any data.',
    confirmLabel: 'Deactivate',
    confirmColor: 'warning',
  },
  reactivate: {
    title: 'Reactivate this student?',
    description: 'The student profile will become active again for tutor matching.',
    confirmLabel: 'Reactivate',
    confirmColor: 'success',
  },
};
