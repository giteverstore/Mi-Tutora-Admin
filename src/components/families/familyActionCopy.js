export const FAMILY_ACTION_COPY = {
  suspend: {
    title: 'Suspend this family account?',
    description: 'The family will lose access to booking and messaging until reinstated. This does not delete their data.',
    confirmLabel: 'Suspend',
    confirmColor: 'warning',
  },
  reactivate: {
    title: 'Reactivate this family account?',
    description: 'The family will regain full access to the platform.',
    confirmLabel: 'Reactivate',
    confirmColor: 'success',
  },
  terminate: {
    title: 'Terminate this family account?',
    description: 'This permanently closes the account for every student linked to this family. Only use this for serious policy violations.',
    confirmLabel: 'Terminate',
    confirmColor: 'error',
  },
};
