// src/components/modals/ConfirmDeleteProfilePhotoModal/index.jsx
// Confirm before removing the profile photo: the 'delete-photo' variant of
// ConfirmActionModal, so both say the same thing (it can't be undone).

import React from 'react';
import ConfirmActionModal from '../ConfirmActionModal';

const ConfirmDeleteProfilePhotoModal = (props) => <ConfirmActionModal {...props} variant="delete-photo" />;

export default ConfirmDeleteProfilePhotoModal;
