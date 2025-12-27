import { db } from "./firebase-config.js";
import { ref, get, set, runTransaction } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-database.js";

async function staffLogin(username, password) {
    if (!username || !password) return { success: false, message: "Username and password are required." };
    const staffRef = ref(db, `staffdata/${username}`);
    const snapshot = await get(staffRef);
    if (snapshot.exists() && snapshot.val().password === password) return { success: true, message: "Login successful.", user: username };
    else return { success: false, message: "Invalid credentials." };
}

async function addUserByStaff(userData) {
    const { username, password, plan, access, createdBy } = userData;
    if (!username || !password || !plan || !access || !createdBy) return { success: false, message: "Missing required user data." };
    const costs = { '10': 1, '20': 2, '30': 3 };
    const days = parseInt(plan);
    const cost = costs[plan];
    if (!cost) return { success: false, message: "Invalid plan selected." };
    const staffRef = ref(db, `staffdata/${createdBy}`);
    const userRef = ref(db, `userinfo/${username}`);
    const userSnapshot = await get(userRef);
    if (userSnapshot.exists()) return { success: false, message: "Username already exists." };
    try {
        const result = await runTransaction(staffRef, (staff) => {
            if (staff) {
                if (staff.credits && staff.credits >= cost) { staff.credits -= cost; return staff; } 
                else { return; }
            }
            return staff;
        });
        if (!result.committed) return { success: false, message: "Not enough credits for this plan." };
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + days);
        const pad = n => n.toString().padStart(2, '0');
        const formattedExpiry = `${pad(expiryDate.getDate())}-${pad(expiryDate.getMonth() + 1)}-${expiryDate.getFullYear()} ${pad(expiryDate.getHours())}:${pad(expiryDate.getMinutes())}`;
        const now = new Date();
        const rgtime = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
        const newUser = { username, password, status: "active", validity: formattedExpiry, access, device: "null", rgtime, createdBy };
        await set(userRef, newUser);
        return { success: true, message: `User created! ${cost} credit(s) used. Remaining: ${result.snapshot.val().credits}` };
    } catch (error) {
        return { success: false, message: `Transaction failed: ${error.message}` };
    }
}

async function getMyUsers(staffUsername) {
    const usersRef = ref(db, "userinfo");
    const snapshot = await get(usersRef);
    if (snapshot.exists()) {
        const allUsers = snapshot.val();
        const myUsers = {};
        for (const username in allUsers) {
            if (allUsers[username].createdBy === staffUsername) {
                myUsers[username] = allUsers[username];
            }
        }
        return { success: true, data: myUsers };
    } else {
        return { success: false, message: "No users found." };
    }
}

export { staffLogin, addUserByStaff, getMyUsers };