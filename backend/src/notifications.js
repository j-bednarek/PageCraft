const { sendEmail } = require('./email');

function formatDate(date) {
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

async function notifyLimitChanges(user, { unpublished, marked, deleteAt }) {
    if (unpublished.length === 0 && marked.length === 0) {
        return;
    }

    const lines = [`Hi ${user.name},`, '', 'Your plan changed and some of your pages no longer fit its limits.'];
    if (unpublished.length > 0) {
        lines.push('', 'These pages are offline now and went back to drafts:');
        unpublished.forEach((page) => lines.push(`- ${page.title}`));
    }
    if (marked.length > 0) {
        lines.push('', `These drafts will be deleted on ${formatDate(deleteAt)}:`);
        marked.forEach((page) => lines.push(`- ${page.title}`));
        lines.push('', 'Delete other drafts or upgrade your plan to keep them.');
    }
    lines.push('', `Your plan: ${process.env.APP_URL}/account?tab=plan`, '', 'PageCraft');

    await sendEmail({ to: user.email, subject: 'Changes to your PageCraft pages', text: lines.join('\n') });
}

module.exports = { notifyLimitChanges };
