'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  AdjustmentsVerticalIcon,
  EllipsisHorizontalIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import {
  Input,
  Button,
  Card,
  CardBody,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Pagination,
  Modal,
  ModalBody,
  ModalContent,
} from '@heroui/react';
import ChatClientModal from '../../../../components/ChatClientModal';
import SubmitWork from './ContractSubmitWork';
import ContractListState from './ContractListState';
import {
  useOngoingContracts,
  useRequestExtension,
} from '../queries/artist-contracts.queries';
import {
  getContractErrorMessage,
  toOngoingRow,
  type OngoingRow,
} from '../utils/contract-formatters';
import { ContractStatus } from '../types/contract-types';

const OngoingContracts = ({ dateFilter, setDateFilter, dateOptions }) => {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [openMenuContract, setOpenMenuContract] = useState(null);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [currentContract, setCurrentContract] = useState<OngoingRow | null>(null);
  const [newDeadline, setNewDeadline] = useState('');
  const [extensionReason, setExtensionReason] = useState('');
  const [additionalPayment, setAdditionalPayment] = useState('');
  const requestExtension = useRequestExtension();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRefs = useRef<Record<string, HTMLElement | null>>({});
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });

  const warningMessages = [
    <>
      All disputes must be reported while the project status is{' '}
      <span className='font-semibold'>&#39;Active&#39;</span>. Once the project deadline
      passes or is marked <span className='font-semibold'>&#39;Completed&#39;</span>, the
      project is automatically finalised, and payments are released. Please, review all
      deliverables before the project window closes.
    </>,
    <>
      Need more time? Submit an extension request before the active deadline. Once a
      project reaches its completion date, it automatically locks and closes out,
      preventing any further timeline changes.
    </>,
  ];
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % warningMessages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: Event) => {
      if (menuRef.current && menuRef.current.contains(e.target as Node)) {
        return;
      }
      const isButton = Object.values(menuButtonRefs.current).some(
        (btn) => btn && btn.contains(e.target as Node)
      );
      if (isButton) {
        return;
      }
      setOpenMenuContract(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const { data, isLoading, isError, error, refetch } = useOngoingContracts();
  const pendingProjects = React.useMemo(
    () => (data?.data.contracts ?? []).map(toOngoingRow),
    [data]
  );

  // Filter by search
  let filteredContracts = pendingProjects.filter((contract) =>
    contract.title.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination state & calculations
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const totalPages = Math.ceil(filteredContracts.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredContracts.slice(startIndex, endIndex);

  if (isLoading) return <ContractListState type='loading' variant='ongoing' />;
  if (isError) {
    return (
      <ContractListState
        type='error'
        message={getContractErrorMessage(
          error,
          'We could not load your ongoing contracts.'
        )}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className='px-4 lg:px-0'>
      {/* ── Warning Banner ── */}
      <div className='flex items-start gap-2.5 bg-[#FFF4E5] border border-[#FDDCAA] rounded-lg px-4 py-3 mb-5 w-full max-w-[750px] overflow-hidden relative'>
        <div className='flex items-start shrink-0 z-10 bg-[#FFF4E5] pr-2 pt-1.5'>
          <ExclamationTriangleIcon className='w-[18px] h-[18px] text-[#F59E0B]' />
        </div>
        <div className='flex-1 w-full relative flex items-start'>
          {/* Invisible placeholder to enforce a consistent container height based on the longest text */}
          <p className='text-[13.5px] font-medium leading-relaxed pr-2 py-1 opacity-0 pointer-events-none select-none w-full m-0 invisible'>
            {warningMessages[0]}
          </p>

          <AnimatePresence mode='wait'>
            <motion.p
              key={messageIndex}
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -30, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className='text-[13.5px] font-medium text-[#B45309] m-0 w-full leading-relaxed pr-2 py-1 absolute top-0 left-0'
            >
              {warningMessages[messageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* ── Search and Filter Bar ── */}
      <div className='mb-4 lg:mb-6 w-full'>
        <div className='flex items-center gap-3 w-full'>
          {/* Search input — full width, shared between mobile & desktop */}
          <div className='flex items-center flex-1 w-full'>
            <Input
              type='text'
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder='Search project'
              startContent={<MagnifyingGlassIcon className='h-5 w-5 text-gray-400' />}
              className='w-full'
              classNames={{
                input: 'text-sm',
                inputWrapper:
                  'border border-gray-300 rounded-full bg-white hover:border-gray-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 px-4 h-[48px] lg:h-[42px]',
              }}
            />
          </div>

          {/* Mobile: icon-only filter button */}
          <div className='lg:hidden shrink-0'>
            <Dropdown
              placement='bottom-end'
              shouldBlockScroll={false}
              classNames={{ content: 'min-w-[150px]' }}
            >
              <DropdownTrigger>
                <button
                  type='button'
                  className='flex items-center justify-center w-11 h-11 rounded-full bg-white border border-gray-200 hover:border-gray-300 active:bg-gray-50 transition-colors shadow-sm'
                  aria-label='Filter contracts'
                >
                  <AdjustmentsVerticalIcon className='h-5 w-5 text-gray-500' />
                </button>
              </DropdownTrigger>
              <DropdownMenu
                aria-label='Date Filter'
                onAction={(key) => {
                  setDateFilter(key);
                  setCurrentPage(1);
                }}
                selectedKeys={[dateFilter]}
                selectionMode='single'
              >
                {dateOptions?.map((option) => (
                  <DropdownItem key={option}>{option}</DropdownItem>
                ))}
                <DropdownItem key='' className='text-danger' color='danger'>
                  Reset Filter
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>

          {/* Desktop: full "Sort by Date" button */}
          <div className='hidden lg:flex items-center shrink-0'>
            <Dropdown
              placement='bottom-end'
              shouldBlockScroll={false}
              classNames={{ content: 'min-w-[150px]' }}
            >
              <DropdownTrigger>
                <Button
                  variant='bordered'
                  className='bg-white border border-gray-200 rounded-full text-[14px] font-medium text-[#222222] px-4 h-[40px] flex items-center gap-2'
                >
                  <AdjustmentsVerticalIcon className='h-4 w-4 text-gray-500' />
                  Sort by Date
                  <ChevronDownIcon className='h-4 w-4 text-gray-400' />
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                aria-label='Date Filter'
                onAction={(key) => {
                  setDateFilter(key);
                  setCurrentPage(1);
                }}
                selectedKeys={[dateFilter]}
                selectionMode='single'
              >
                {dateOptions?.map((option) => (
                  <DropdownItem key={option}>{option}</DropdownItem>
                ))}
                <DropdownItem key='' className='text-danger' color='danger'>
                  Reset Filter
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
      </div>

      {/* ── Contract Cards ── */}
      <div className='w-full space-y-3'>
        {currentItems.map((contract, index) => (
          <React.Fragment key={contract.id || index}>
            {/* ── MOBILE Card ── */}
            <div className='lg:hidden'>
              <Card
                shadow='none'
                className='bg-white border border-gray-200 rounded-[12px] w-full overflow-visible'
                classNames={{ base: 'overflow-visible' }}
              >
                <CardBody className='px-4 py-4 overflow-visible'>
                  <SubmitWork
                    contractId={contract.id}
                    isResubmit={
                      contract.status === ContractStatus.WaitingApproval ||
                      contract.status === ContractStatus.ChangeRequested
                    }
                    trigger={
                      <button
                        id={`submit-modal-btn-${contract.id || index}`}
                        style={{ display: 'none' }}
                      >
                        Submit Project
                      </button>
                    }
                  />

                  <div className='flex items-start justify-between gap-2 w-full min-w-0 mb-2'>
                    <button
                      className='flex-1 min-w-0 text-left'
                      onClick={() =>
                        router.push(
                          `/artist-page/ongoing-contract-information?id=${encodeURIComponent(contract.id || '')}&status=${encodeURIComponent(contract.status || '')}`
                        )
                      }
                    >
                      <h3 className='text-[15px] font-bold text-[#111111] truncate leading-snug'>
                        {contract.title}
                      </h3>
                    </button>

                    <button
                      type='button'
                      ref={(el) => {
                        menuButtonRefs.current[contract.id || index] = el;
                      }}
                      className='flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors shrink-0 -mt-0.5'
                      onClick={(e) => {
                        e.stopPropagation();
                        const btnId = contract.id || index;
                        const btnEl = menuButtonRefs.current[btnId];
                        if (btnEl) {
                          const rect = btnEl.getBoundingClientRect();
                          setMenuPosition({
                            top: rect.bottom + 4,
                            right: window.innerWidth - rect.right,
                          });
                        }
                        setOpenMenuContract(
                          openMenuContract?.id === (contract.id || index)
                            ? null
                            : { ...contract, indexFallback: index }
                        );
                      }}
                    >
                      <EllipsisHorizontalIcon className='w-5 h-5 text-gray-500' />
                    </button>
                  </div>

                  {contract.status === ContractStatus.ChangeRequested && (
                    <div className='mb-2'>
                      <span className='inline-flex items-center bg-[#E0F2FE] text-[#0284C7] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                        Change Requested
                      </span>
                    </div>
                  )}
                  {contract.status === ContractStatus.WaitingApproval && (
                    <div className='mb-2'>
                      <span className='inline-flex items-center bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                        Waiting Approval
                      </span>
                    </div>
                  )}
                  {contract.status === ContractStatus.ExtensionRequested && (
                    <div className='mb-2'>
                      <span className='inline-flex items-center bg-[#F3E8FF] text-[#7C3AED] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                        Extension Requested
                      </span>
                    </div>
                  )}
                  {contract.status === ContractStatus.DeadlineApproved && (
                    <div className='mb-2'>
                      <span className='inline-flex items-center bg-[#DCFCE7] text-[#16A34A] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                        Deadline Approved
                      </span>
                    </div>
                  )}
                  {contract.status === ContractStatus.DeadlineExtended && (
                    <div className='mb-2'>
                      <span className='inline-flex items-center bg-[#E0F2FE] text-[#0284C7] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                        Deadline Extended
                      </span>
                    </div>
                  )}
                  {contract.status === ContractStatus.ExtensionRejected && (
                    <div className='mb-2'>
                      <span className='inline-flex items-center bg-[#FEE2E2] text-[#DC2626] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                        Extension Rejected
                      </span>
                    </div>
                  )}

                  <div
                    className='space-y-1 cursor-pointer'
                    onClick={() =>
                      router.push(
                        `/artist-page/ongoing-contract-information?id=${encodeURIComponent(contract.id || '')}&status=${encodeURIComponent(contract.status || '')}${contract.status === ContractStatus.DeadlineExtended ? '&isExtended=true' : ''}`
                      )
                    }
                  >
                    <div className='flex items-center gap-2 text-[13px]'>
                      <span className='text-gray-400'>Start Date -</span>
                      <span className='font-medium text-[#222222]'>
                        {contract.StartDate}
                      </span>
                    </div>
                    <div className='flex items-center justify-between text-[13px]'>
                      <div className='flex items-center gap-2'>
                        <span className='text-gray-400'>End Date -</span>
                        <span className='font-medium text-[#222222]'>
                          {contract.EndDate}
                        </span>
                      </div>
                      {contract.timeLeft && (
                        <span
                          className={`text-[13px] font-medium ${contract.timeLeft.includes('1h') ? 'text-[#E05656]' : 'text-[#333333]'}`}
                        >
                          {contract.timeLeft}
                        </span>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>

            {/* ── DESKTOP Card ── */}
            <div
              className='hidden lg:flex bg-white border border-[#EAEAEA] rounded-[10px] p-5 lg:px-8 lg:py-5 transition-all hover:bg-gray-50 cursor-pointer items-center justify-between'
              onClick={() =>
                router.push(
                  `/artist-page/ongoing-contract-information?id=${encodeURIComponent(contract.id || '')}&status=${encodeURIComponent(contract.status || '')}${contract.status === ContractStatus.DeadlineExtended ? '&isExtended=true' : ''}`
                )
              }
            >
              <div className='flex flex-col items-start gap-1.5 w-[33%] pr-4'>
                <h3 className='font-bold text-[15px] text-[#111111] truncate w-full'>
                  {contract.title}
                </h3>
                {contract.status === ContractStatus.ChangeRequested && (
                  <span className='inline-flex items-center bg-[#E0F2FE] text-[#0284C7] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                    Change Requested
                  </span>
                )}
                {contract.status === ContractStatus.WaitingApproval && (
                  <span className='inline-flex items-center bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                    Waiting Approval
                  </span>
                )}
                {contract.status === ContractStatus.ExtensionRequested && (
                  <span className='inline-flex items-center bg-[#F3E8FF] text-[#7C3AED] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                    Extension Requested
                  </span>
                )}
                {contract.status === ContractStatus.DeadlineApproved && (
                  <span className='inline-flex items-center bg-[#DCFCE7] text-[#16A34A] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                    Deadline Approved
                  </span>
                )}
                {contract.status === ContractStatus.DeadlineExtended && (
                  <span className='inline-flex items-center bg-[#E0F2FE] text-[#0284C7] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                    Deadline Extended
                  </span>
                )}
                {contract.status === ContractStatus.ExtensionRejected && (
                  <span className='inline-flex items-center bg-[#FEE2E2] text-[#DC2626] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]'>
                    Extension Rejected
                  </span>
                )}
              </div>

              <div className='flex items-center gap-6 w-[28%]'>
                <div className='flex flex-col items-start text-[13px] font-satoshi'>
                  <div className='flex items-center gap-2 mb-1'>
                    <span className='text-gray-400'>Start Date -</span>
                    <span className='font-medium text-[#222222]'>
                      {contract.StartDate}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <span className='text-gray-400'>End Date -</span>
                    <span className='font-medium text-[#222222]'>{contract.EndDate}</span>
                  </div>
                </div>
                {contract.timeLeft && (
                  <span
                    className={`text-[13px] font-medium whitespace-nowrap ${contract.timeLeft.includes('1h') ? 'text-[#E05656]' : 'text-[#333333]'}`}
                  >
                    {contract.timeLeft}
                  </span>
                )}
              </div>

              <div
                className='flex items-center justify-end gap-3 flex-1'
                onClick={(e) => e.stopPropagation()}
              >
                <SubmitWork
                  contractId={contract.id}
                  isResubmit={
                    contract.status === ContractStatus.WaitingApproval ||
                    contract.status === ContractStatus.ChangeRequested
                  }
                  trigger={
                    <Button
                      className='bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] text-[#035A7A] font-semibold rounded-full h-[40px] border-0 shadow-sm text-sm hover:opacity-90 transition-opacity w-[145px] shrink-0'
                      radius='full'
                    >
                      {contract.status === ContractStatus.WaitingApproval ||
                      contract.status === ContractStatus.ChangeRequested
                        ? 'Resubmit'
                        : 'Submit Project'}
                    </Button>
                  }
                />
                <ChatClientModal
                  trigger={
                    <Button
                      className='bg-transparent text-[#222222] font-semibold rounded-full h-[40px] border border-gray-300 text-sm hover:bg-gray-50 transition-colors w-[125px] shrink-0'
                      radius='full'
                    >
                      Chat Client
                    </Button>
                  }
                />

                <Dropdown
                  placement='bottom-end'
                  shouldBlockScroll={false}
                  classNames={{
                    content:
                      'bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-gray-100 min-w-[170px] p-1.5',
                  }}
                >
                  <DropdownTrigger>
                    <div className='flex items-center justify-end gap-1.5 cursor-pointer py-2 px-1 hover:opacity-75 transition-opacity select-none w-[75px] shrink-0'>
                      <span className='text-sm font-semibold text-[#222222]'>More</span>
                      <EllipsisHorizontalIcon className='w-5 h-5 text-gray-500' />
                    </div>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label='More Options'
                    classNames={{
                      base: 'p-0',
                    }}
                  >
                    <DropdownItem
                      key='request_extension'
                      className='text-sm font-medium text-[#222222] py-2 px-3 rounded-lg data-[hover=true]:bg-default'
                      onPress={() => {
                        setCurrentContract(contract);
                        setShowExtensionModal(true);
                      }}
                    >
                      Request Extension
                    </DropdownItem>
                    <DropdownItem
                      key='report'
                      className='text-sm font-medium text-red-500 hover:text-red-600 data-[hover=true]:bg-default py-2 px-3 rounded-lg'
                      onPress={() => {
                        router.push(
                          `/artist-page/report-dispute?contractId=${encodeURIComponent(contract.id || '')}`
                        );
                      }}
                    >
                      Report Dispute
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Portal dropdown for mobile three-dot menu */}
      {openMenuContract !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuPosition.top,
              right: menuPosition.right,
              zIndex: 9999,
            }}
            className='w-44 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden flex flex-col'
          >
            <button
              className='w-full text-left px-4 py-3 text-sm text-[#222222] hover:bg-[#F7FBFD] hover:text-[#3A98BB] transition-colors font-medium border-b border-gray-100 cursor-pointer'
              onClick={(e) => {
                e.stopPropagation();
                const modalBtnId =
                  openMenuContract?.id || openMenuContract?.indexFallback;
                const modalBtn = document.getElementById(
                  `submit-modal-btn-${modalBtnId}`
                );
                if (modalBtn) modalBtn.click();
                setOpenMenuContract(null);
              }}
            >
              {openMenuContract?.status === ContractStatus.WaitingApproval ||
              openMenuContract?.status === ContractStatus.ChangeRequested
                ? 'Resubmit'
                : 'Submit Project'}
            </button>
            <button
              className='w-full text-left px-4 py-3 text-sm text-[#222222] hover:bg-[#F7FBFD] hover:text-[#3A98BB] transition-colors font-medium border-b border-gray-100 cursor-pointer'
              onClick={(e) => {
                e.stopPropagation();
                setCurrentContract(openMenuContract);
                setShowExtensionModal(true);
                setOpenMenuContract(null);
              }}
            >
              Request Extension
            </button>
            <button
              className='w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors font-medium cursor-pointer'
              onClick={(e) => {
                e.stopPropagation();
                router.push(
                  `/artist-page/report-dispute?contractId=${encodeURIComponent(openMenuContract?.id || '')}`
                );
                setOpenMenuContract(null);
              }}
            >
              Report Dispute
            </button>
          </div>,
          document.body
        )}

      {/* Request Extension Modal */}
      <Modal
        isOpen={showExtensionModal}
        onOpenChange={setShowExtensionModal}
        classNames={{
          base: 'bg-white w-[90vw] max-w-md p-0',
          backdrop: 'bg-black/50',
          closeButton: 'top-3 right-3 text-gray-400 hover:text-gray-600',
        }}
        size='md'
        backdrop='blur'
        placement='center'
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalBody className='py-5 px-6'>
                <div className='text-center mb-4'>
                  <h2 className='text-xl font-bold text-[#E68A1D] mb-1 font-satoshi'>
                    Request Extension
                  </h2>
                  <p className='text-xs text-gray-600 font-satoshi'>
                    Extend the contract deadline by days.
                  </p>
                </div>

                <div className='space-y-3'>
                  {/* Current Deadline */}
                  <div>
                    <label className='text-xs font-bold text-[#222222] mb-1 block'>
                      Current Deadline
                    </label>
                    <div className='bg-[#F5F5F5] border-0 rounded-lg px-4 py-2 text-xs text-gray-500 w-3/5 font-satoshi'>
                      {currentContract?.EndDate || '—'}
                    </div>
                  </div>

                  {/* New Deadline */}
                  <div>
                    <label className='text-xs font-bold text-[#222222] mb-1 block'>
                      New Deadline
                    </label>
                    <div className='relative w-3/5'>
                      <Input
                        type='date'
                        placeholder='DD/MM/YY'
                        value={newDeadline}
                        onValueChange={setNewDeadline}
                        classNames={{
                          input: 'text-xs font-satoshi text-gray-600',
                          inputWrapper:
                            'bg-white border border-[#E5E5E5] hover:border-gray-400 focus-within:border-[#3A98BB] shadow-sm rounded-lg h-9 min-h-9',
                        }}
                      />
                    </div>
                  </div>

                  {/* Reason */}
                  <div>
                    <label className='text-xs font-bold text-[#222222] mb-1 block'>
                      Reason
                    </label>
                    <textarea
                      placeholder=''
                      value={extensionReason}
                      onChange={(e) => setExtensionReason(e.target.value)}
                      className='w-full min-h-[70px] bg-white border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3A98BB] p-3 text-sm font-satoshi resize-none shadow-sm'
                    />
                  </div>

                  {/* Additional Payment */}
                  <div>
                    <label className='text-xs font-bold text-[#222222] mb-1 block'>
                      Additional Payment
                    </label>
                    <div className='w-2/5'>
                      <Input
                        type='number'
                        placeholder='0.00'
                        value={additionalPayment}
                        onValueChange={setAdditionalPayment}
                        classNames={{
                          input: 'text-xs font-satoshi text-gray-600',
                          inputWrapper:
                            'bg-white border border-[#E5E5E5] hover:border-gray-400 shadow-sm rounded-lg h-9 min-h-9',
                        }}
                      />
                      <p className='text-[10px] text-gray-400 mt-1 font-satoshi'>
                        (Commission: 10%)
                      </p>
                    </div>
                  </div>
                </div>

                {requestExtension.isError && (
                  <p className='text-xs text-[#E05656] mt-3' role='alert'>
                    {getContractErrorMessage(requestExtension.error)}
                  </p>
                )}
                <div className='flex gap-4 mt-5'>
                  <Button
                    className='flex-1 bg-[#EBEBEB] text-[#555555] font-semibold rounded-full border-0 h-10'
                    onPress={() => {
                      requestExtension.reset();
                      onClose();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    className='flex-1 bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] text-[#035A7A] font-semibold rounded-full border-0 h-10 shadow-sm'
                    isLoading={requestExtension.isPending}
                    isDisabled={
                      !currentContract?.id || !newDeadline || !extensionReason.trim()
                    }
                    onPress={async () => {
                      try {
                        await requestExtension.mutateAsync({
                          contractId: currentContract.id,
                          newDeadline,
                          reason: extensionReason.trim(),
                          ...(additionalPayment
                            ? { additionalPayment: Number(additionalPayment) }
                            : {}),
                        });
                      } catch {
                        return; // the error message is shown above the buttons
                      }
                      setNewDeadline('');
                      setExtensionReason('');
                      setAdditionalPayment('');
                      onClose();
                    }}
                  >
                    Send Request
                  </Button>
                </div>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Pagination */}
      {totalPages > 0 && (
        <div className='flex justify-center items-center mt-8 w-full'>
          <Pagination
            showControls
            total={totalPages}
            page={currentPage}
            onChange={setCurrentPage}
            classNames={{
              cursor: 'bg-[#3A98BB] text-white',
            }}
          />
        </div>
      )}

      {/* Empty State */}
      {filteredContracts.length === 0 && (
        <div className='text-center py-12'>
          <p className='text-gray-500'>
            {search ? 'No contracts match your search' : 'No ongoing contracts'}
          </p>
        </div>
      )}
    </div>
  );
};

export default OngoingContracts;
