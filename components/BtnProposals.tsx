'use client';
import React from 'react';
import CustomButton from './CustomButton';
import CtaButtonGroup from './ui/CtaButtonGroup';

type BtnProposalsProps = {
  sendText?: string;
  saveText?: string;
  saveIcon?: React.ReactNode;
  showSaveIcon?: boolean;
  saveButtonStyle?: React.CSSProperties;
  containerClassName?: string;
  buttonWidth?: string;
  handleSubmitProposal?: () => void;
  handleViewProposal?: () => void;
  handleWithdrawProposal?: () => void;
  handleSave?: () => void;
  proposalSubmitted?: boolean;
  isSaved?: boolean;
  sendDisabled?: boolean;
  saveDisabled?: boolean;
};

/**
 * BtnProposals component to render a reusable "Send Proposal" and "Save Job" button block.
 */
const BtnProposals = ({
  sendText = 'Send Proposal',
  saveText = 'Save Job',
  saveIcon = null,
  showSaveIcon = true,
  saveButtonStyle = {},
  containerClassName = '',
  buttonWidth = 'w-full lg:w-48',
  handleSubmitProposal,
  handleViewProposal,
  handleWithdrawProposal,
  handleSave,
  proposalSubmitted = false,
  isSaved,
  sendDisabled = false,
  saveDisabled = false,
}: BtnProposalsProps) => {
  return (
    <div
      className={`w-full rounded-2xl border border-[#EAEAEA] bg-white px-4 py-4 lg:bg-[#FAFAFA] lg:px-6 lg:py-8 ${containerClassName}`}
    >
      <CtaButtonGroup direction='column' className='lg:gap-6'>
        <CustomButton
          text={sendText}
          isDisabled={sendDisabled}
          className={`${buttonWidth} text-[#035A7A]`}
          onPress={proposalSubmitted ? handleViewProposal : handleSubmitProposal}
        />

        <CustomButton
          className={`${buttonWidth} text-[#767676]`}
          icon={null}
          text={saveText}
          isDisabled={saveDisabled}
          onPress={proposalSubmitted ? handleWithdrawProposal : handleSave}
          style={proposalSubmitted ? {
            background: 'transparent',
            color: '#767676',
            border: '1px solid #E0E0E0',
          } : {
            background: isSaved ? '#3A98BB' : 'transparent',
            color: isSaved ? 'white' : '#767676',
            border: isSaved ? 'none' : '1px solid #3A98BB',
            ...saveButtonStyle,
          }}
        />
      </CtaButtonGroup>
    </div>
  );
};

export default BtnProposals;
