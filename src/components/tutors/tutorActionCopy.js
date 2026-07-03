export const TUTOR_ACTION_COPY = {
  suspend: {
    title: 'Suspend tutor account?',
    description: 'The tutor will lose access to the platform until reactivated. Their data is preserved. Enter a reason below.',
    confirmLabel: 'Suspend',
    confirmColor: 'warning',
  },
  reactivate: {
    title: 'Reactivate tutor account?',
    description: 'The tutor will regain full access to the platform immediately.',
    confirmLabel: 'Reactivate',
    confirmColor: 'primary',
  },
  terminate: {
    title: 'Terminate tutor account?',
    description: 'This permanently closes the account. Only use this for serious, repeated policy violations. This action cannot be undone.',
    confirmLabel: 'Terminate',
    confirmColor: 'error',
  },
  resetVerification: {
    title: 'Reset verification status?',
    description: 'The tutor\'s verification will be reset to Not Submitted. They will need to re-upload documents and go through the verification queue again.',
    confirmLabel: 'Reset',
    confirmColor: 'warning',
  },
};
