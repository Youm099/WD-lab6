import bcrypt from "bcryptjs";

const a = await bcrypt.hash("senegal2026", 12);
const b = await bcrypt.hash("senegal2026", 12);
console.log(a);
console.log(b);
console.log(await bcrypt.compare("senegal2026", a));
console.log(await bcrypt.compare("Senegal2026", a));
