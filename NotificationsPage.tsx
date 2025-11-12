

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { NOTIFICATIONS } from '../constants';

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

export default function NotificationsPage() {
    const navigate = useNavigate();
    return (
        <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="text-[#9aa0a6]"><i className="fas fa-arrow-left text-xl"></i></button>
                <h1 className="text-sm font-semibold text-[#9aa0a6]">Notifications</h1>
            </div>
            <div className="flex flex-col gap-3">
                {NOTIFICATIONS.length > 0 ? NOTIFICATIONS.map(notif => (
                    <div key={notif.id} className={`bg-gradient-to-b from-white/5 to-white/[.01] p-3 rounded-lg border-l-4 ${notif.read ? 'border-transparent' : 'border-[#ff9800]'}`}>
                        <div className="font-bold">{notif.title}</div>
                        <p className="text-sm text-[#9aa0a6]">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-2">{timeAgo(notif.date)}</p>
                    </div>
                )) : <p className="text-center text-sm text-[#9aa0a6] py-4">No notifications yet.</p>}
            </div>
        </div>
    );
}
