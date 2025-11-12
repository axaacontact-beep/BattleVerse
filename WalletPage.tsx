
import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { User, Transaction } from '../types';
import Modal from '../components/Modal';
import SuccessPopup from '../components/SuccessPopup';

const timeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) {
        const years = Math.floor(interval);
        return years + (years > 1 ? " years ago" : " year ago");
    }
    interval = seconds / 2592000;
    if (interval > 1) {
        const months = Math.floor(interval);
        return months + (months > 1 ? " months ago" : " month ago");
    }
    interval = seconds / 86400;
    if (interval > 1) {
        const days = Math.floor(interval);
        return days + (days > 1 ? " days ago" : " day ago");
    }
    interval = seconds / 3600;
    if (interval > 1) {
        const hours = Math.floor(interval);
        return hours + (hours > 1 ? " hours ago" : " hour ago");
    }
    interval = seconds / 60;
    if (interval > 1) {
        const minutes = Math.floor(interval);
        return minutes + (minutes > 1 ? " minutes ago" : " minute ago");
    }
    if (seconds < 10) {
        return "just now";
    }
    return Math.floor(seconds) + " seconds ago";
};


interface WalletContext {
    user: User;
    transactions: Transaction[];
    updateUser: (data: Partial<User>) => void;
    addTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
}

const quickAmounts = [100, 200, 500, 1000];

const qrCodeMap: { [key: number]: string } = {
    100: 'https://i.postimg.cc/4y4C3hJ6/Untitled77-20251111153325.png',
    200: 'https://i.postimg.cc/FzFtKJ9b/Untitled77-20251111153411.png',
    500: 'https://i.postimg.cc/7hPvLTxg/Untitled77-20251111153429.png',
    1000: 'https://i.postimg.cc/qRxV0Gdx/Untitled77-20251111153441.png',
};
const genericQrCode = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=battleverse@upi';


export default function WalletPage() {
    const { user, transactions, addTransaction } = useOutletContext<WalletContext>();
    
    const [modal, setModal] = useState<'none' | 'deposit' | 'payment' | 'withdraw' | 'success'>('none');
    const [amount, setAmount] = useState('');
    const [selectedQuickAmount, setSelectedQuickAmount] = useState<number | null>(null);
    const [successContent, setSuccessContent] = useState({ title: '', message: ''});
    const [transactionId, setTransactionId] = useState('');

    const statusStyles: { [key in Transaction['status']]: string } = {
        approved: 'bg-green-500/10 text-green-400 border-green-500/20',
        pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
        rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    };

    const handleAmountClick = (amt: number) => {
        setAmount(amt.toString());
        setSelectedQuickAmount(amt);
    };
    
    const handleDepositSubmit = () => {
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
          alert('Please enter a valid amount.');
          return;
        }
        setModal('payment');
    };

    const handleTransactionIdSubmit = () => {
        const numAmount = parseFloat(amount);
        if (!transactionId.trim()) {
            alert('Please enter a valid Transaction ID.');
            return;
        }
        
        addTransaction({
            type: 'deposit',
            amount: numAmount,
            note: `Deposit via UPI`,
            status: 'pending',
            transactionId: transactionId,
        });

        setSuccessContent({ 
            title: 'Deposit Request Submitted', 
            message: `Your request for ₹${numAmount} is being processed. It may take up to 5 minutes to reflect in your wallet after approval.`
        });
        setModal('success');
    };
    
    const handleWithdrawSubmit = () => {
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            alert('Please enter a valid amount.');
            return;
        }
        if (numAmount > user.winningBalance) {
            alert('Withdrawal amount cannot exceed your winning balance.');
            return;
        }
        addTransaction({
            type: 'withdraw',
            amount: -numAmount,
            note: 'Withdrawal Request',
            status: 'pending',
        });
        setSuccessContent({ title: 'Withdrawal Request Sent!', message: 'Your withdrawal request has been received and will be processed within 1–3 days.' });
        setModal('success');
    };

    const closeModal = () => {
        setModal('none');
        setAmount('');
        setSelectedQuickAmount(null);
        setTransactionId('');
    };

    const renderTransactionItem = (tx: Transaction) => (
        <div key={tx.id} className="bg-white/5 p-2.5 rounded-lg flex justify-between items-center border border-white/5">
            <div>
                <div className="font-bold capitalize">{tx.note}</div>
                <div className="text-xs text-[#9aa0a6]">{timeAgo(tx.date)}</div>
            </div>
            <div className="flex flex-col items-end">
                <div className={`font-black ${tx.amount > 0 ? 'text-[#4caf50]' : 'text-[#FF6B6B]'}`}>
                    {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString()}
                </div>
                 <div className={`text-xs font-bold px-2 py-0.5 rounded-full mt-1 capitalize border ${statusStyles[tx.status]}`}>
                    {tx.status}
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-3.5">
            <h1 className="text-sm font-semibold text-[#9aa0a6]">Wallet</h1>

            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-4 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <div className="text-sm text-[#9aa0a6]">Total Balance</div>
                        <div className="font-black text-2xl">₹ {user.totalBalance.toLocaleString()}</div>
                    </div>
                    <div>
                        <div className="text-sm text-[#9aa0a6]">Winnings</div>
                        <div className="font-black text-2xl text-green-400">₹ {user.winningBalance.toLocaleString()}</div>
                    </div>
                </div>
                <div className="flex gap-2.5 mt-4">
                    <button onClick={() => setModal('deposit')} className="flex-1 py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#1c4b2b] to-[#16421f] text-white shadow-[0_6px_0_rgba(11,34,15,0.6)]">DEPOSIT</button>
                    <button onClick={() => setModal('withdraw')} className="flex-1 py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)]">WITHDRAW</button>
                </div>
            </div>

            {user.upi && (
                <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-3 flex justify-between items-center shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                    <div className="font-semibold text-sm">
                        <span className="text-[#9aa0a6]">UPI:</span> <span className="text-white font-bold">{user.upi}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-green-500/10 text-green-400 text-xs font-bold px-2.5 py-1 rounded-full border border-green-500/20">
                        <i className="fas fa-check-circle"></i>
                        <span>Verified</span>
                    </div>
                </div>
            )}

            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-3 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                <div className="font-extrabold mb-3">Transaction History</div>
                <div className="flex flex-col gap-2">
                    {transactions.length > 0 ? transactions.map(renderTransactionItem) : <p className="text-center text-sm text-[#9aa0a6] py-4">No transactions found.</p>}
                </div>
            </div>

            {modal === 'deposit' && (
                <Modal title="Deposit Funds" onClose={closeModal}>
                    <div className="flex flex-col gap-4">
                        <p className="text-sm text-[#9aa0a6]">Add funds to your deposit balance.</p>
                        <div>
                            <label className="text-sm font-bold text-[#9aa0a6] mb-2 block">Quick Amounts</label>
                            <div className="grid grid-cols-4 gap-2">
                                {quickAmounts.map(amt => (
                                    <button type="button" key={amt} onClick={() => handleAmountClick(amt)} className={`py-3 rounded-lg font-bold border ${selectedQuickAmount === amt ? 'bg-[#ff9800] text-black border-[#ff9800]' : 'bg-white/5 border-white/10 text-white'}`}>₹{amt}</button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="customAmount" className="text-sm font-bold text-[#9aa0a6] mb-2 block">Or Enter Custom Amount</label>
                            <input id="customAmount" type="number" placeholder="e.g., 150" value={amount} onChange={e => { setAmount(e.target.value); setSelectedQuickAmount(null); }} className="w-full p-3 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]" />
                        </div>
                        <button onClick={handleDepositSubmit} className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#1c4b2b] to-[#16421f] text-white shadow-[0_6px_0_rgba(11,34,15,0.6)]">PROCEED</button>
                    </div>
                </Modal>
            )}

            {modal === 'payment' && (
                <Modal title="Complete Your Deposit" onClose={closeModal}>
                    <div className="flex flex-col gap-4 text-center">
                        <p className="text-sm text-[#9aa0a6]">Scan the QR or use the UPI ID to pay <strong className="text-white">₹{amount}</strong></p>
                        <img src={qrCodeMap[Number(amount)] || genericQrCode} alt="QR Code" className="mx-auto rounded-lg" />
                        <div className="font-mono bg-black/30 p-2 rounded-md">battleverse@upi</div>
                        
                        <div className="text-left mt-2">
                            <label htmlFor="transactionId" className="text-sm font-bold text-[#9aa0a6] mb-2 block">Transaction ID</label>
                            <input 
                                id="transactionId" 
                                type="text" 
                                placeholder="Enter UTR / Transaction ID" 
                                value={transactionId} 
                                onChange={e => setTransactionId(e.target.value)} 
                                className="w-full p-3 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]" 
                            />
                        </div>

                        <p className="text-xs text-[#9aa0a6] mt-2">After payment, enter the Transaction ID and click submit. The amount will be reflected in your wallet after admin approval.</p>
                        <button 
                            onClick={handleTransactionIdSubmit} 
                            disabled={!transactionId.trim()}
                            className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)] disabled:opacity-50 disabled:shadow-none"
                        >
                            SUBMIT
                        </button>
                    </div>
                </Modal>
            )}

            {modal === 'withdraw' && (
                <Modal title="Withdraw Winnings" onClose={closeModal}>
                     <div className="flex flex-col gap-4">
                        <p className="text-sm text-[#9aa0a6]">Request a withdrawal from your winning balance of <strong className="text-white">₹{user.winningBalance.toLocaleString()}</strong>.</p>
                        <div>
                            <label htmlFor="withdrawAmount" className="text-sm font-bold text-[#9aa0a6] mb-2 block">Amount</label>
                            <input id="withdrawAmount" type="number" placeholder={`Max ₹${user.winningBalance}`} value={amount} onChange={e => setAmount(e.target.value)} className="w-full p-3 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]" />
                        </div>
                        <button onClick={handleWithdrawSubmit} className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#1c4b2b] to-[#16421f] text-white shadow-[0_6px_0_rgba(11,34,15,0.6)]">REQUEST WITHDRAWAL</button>
                    </div>
                </Modal>
            )}

            {modal === 'success' && (
                <SuccessPopup title={successContent.title} message={successContent.message} onClose={closeModal} />
            )}
        </div>
    );
}
