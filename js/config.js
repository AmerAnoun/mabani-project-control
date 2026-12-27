/* Public connection settings. The publishable key is designed to be public; access is controlled by the database security rules. */
window.PC_CONFIG = {
  url: 'https://jexgkyobcxkwqwmoitmq.supabase.co',
  key: 'sb_publishable_v5KKp8ziiwaHNcTvw6EGQw_-hqtnYKx',
  version: '2.44.2',
  emailEnabled: false,          // true once company SMTP is connected (email invitations + forgot password)
  adminEmail: ''                // administrator contact (Eng. Amer) – to be filled
};

// 2.44.0: area codes and names of the open project (projects.info.areas), set when a project is opened
window.PC_AREAS = {}; window.PC_CODE = '';
// rules of the open project (projects.info): hours per man-day, consultant review period in working days
window.PC_RULES = { hours: 8, review: 7 };
