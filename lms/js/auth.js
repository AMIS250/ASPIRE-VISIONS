/* ============================================
   ASPIRE VISIONS — Auth (sessionStorage only)
   Must sign in every visit. No auto-login.
============================================ */
const AV_DB = {
  isServer() { return location.protocol === 'http:' || location.protocol === 'https:'; },

  getUsers()    { try { return JSON.parse(localStorage.getItem('av_users')||'[]'); } catch(e){ return []; } },
  saveUsers(u)  { localStorage.setItem('av_users', JSON.stringify(u)); },
  getSession()  { try { return JSON.parse(sessionStorage.getItem('av_session')||'null'); } catch(e){ return null; } },
  setSession(u) { sessionStorage.setItem('av_session', JSON.stringify(u)); },
  clearSession(){ sessionStorage.removeItem('av_session'); localStorage.removeItem('av_last_user'); },

  seedDemoAccounts() {
    const u = this.getUsers();
    if (u.find(x => x.email === 'student@aspire.com')) return;
    u.push(
      { id:1, firstName:'Alex',     lastName:'Johnson',  email:'student@aspire.com', password:'demo123', type:'student', phone:'', specialization:'' },
      { id:2, firstName:'Dr. Sarah',lastName:'Williams', email:'trainer@aspire.com', password:'demo123', type:'trainer', phone:'', specialization:'Learning Management' }
    );
    this.saveUsers(u);
  },

  async register(data) {
    if (this.isServer()) {
      try {
        const fd = new FormData();
        fd.append('first_name', data.firstName||''); fd.append('last_name', data.lastName||'');
        fd.append('email', data.email||''); fd.append('password', data.password||'');
        fd.append('confirm_password', data.password||''); fd.append('account_type', data.type||'student');
        fd.append('phone', data.phone||''); fd.append('specialization', data.specialization||'');
        fd.append('trainer_code', data.trainerCode||'');
        const r = await fetch('php/register.php', {method:'POST', body:fd});
        const j = await r.json();
        if (j.success) { this.setSession(j.user); return {success:true, user:j.user}; }
        return {success:false, message:j.message};
      } catch(e) { console.warn('PHP offline:', e.message); }
    }
    return this._localRegister(data);
  },
  _localRegister(data) {
    const users = this.getUsers();
    if (users.find(u => u.email.toLowerCase()===data.email.toLowerCase()))
      return {success:false, message:'Email already registered.'};
    if (data.type==='trainer' && (data.trainerCode||'').trim()!=='ASPIRE2024')
      return {success:false, message:'Invalid trainer code. Use: ASPIRE2024'};
    const nu = { id:Date.now(), firstName:(data.firstName||'').trim(), lastName:(data.lastName||'').trim(),
      email:data.email.trim().toLowerCase(), password:data.password, type:data.type,
      phone:data.phone||'', specialization:data.specialization||'' };
    users.push(nu); this.saveUsers(users);
    const s = {...nu}; delete s.password; this.setSession(s);
    return {success:true, user:s};
  },

  async login(email, password, type) {
    if (this.isServer()) {
      try {
        const fd = new FormData();
        fd.append('email',email); fd.append('password',password); fd.append('account_type',type);
        const r = await fetch('php/login.php', {method:'POST', body:fd});
        const j = await r.json();
        if (j.success) { this.setSession(j.user); return {success:true, user:j.user}; }
        return {success:false, message:j.message};
      } catch(e) { console.warn('PHP offline:', e.message); }
    }
    return this._localLogin(email, password, type);
  },
  _localLogin(email, password, type) {
    const u = this.getUsers().find(u => u.email.toLowerCase()===email.trim().toLowerCase());
    if (!u)               return {success:false, message:'No account found with this email.'};
    if (u.password!==password) return {success:false, message:'Incorrect password.'};
    if (u.type!==type)   { const c=u.type==='trainer'?'Trainer':'Student'; return {success:false, message:`This is a ${c} account. Select "${c}" above.`}; }
    const s={...u}; delete s.password; this.setSession(s); return {success:true, user:s};
  },

  async resetPassword(email, newPass) {
    if (this.isServer()) {
      try {
        const fd=new FormData(); fd.append('email',email); fd.append('password',newPass); fd.append('confirm',newPass);
        const r=await fetch('php/forgot_password.php?action=reset_local',{method:'POST',body:fd});
        const j=await r.json(); if(j.success){this._localReset(email,newPass);return{success:true};} return{success:false,message:j.message};
      } catch(e){}
    }
    return this._localReset(email, newPass);
  },
  _localReset(email, newPass) {
    const users=this.getUsers(), i=users.findIndex(u=>u.email.toLowerCase()===email.trim().toLowerCase());
    if(i===-1) return{success:false,message:'Email not found.'};
    users[i].password=newPass; this.saveUsers(users); return{success:true};
  },
  findLocalUserByEmail(email){ return this.getUsers().find(u=>u.email.toLowerCase()===email.trim().toLowerCase())||null; },

  requireAuth(type) {
    const s = this.getSession();
    if (!s) { window.location.href='index.html'; return null; }
    if (type && s.type!==type) { window.location.href=s.type==='trainer'?'trainer-dashboard.html':'student-dashboard.html'; return null; }
    return s;
  }
};
AV_DB.seedDemoAccounts();
