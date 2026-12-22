export default function Signup() {
  return (
    <form action="/api/signup" method="post">
      <input name="full_name" required />
      <input name="email" type="email" required />
      <input name="phone" required />
      <input name="nic" required placeholder="NIC number (required)" />
      <input name="date_of_birth" type="date" required />
      <input name="home_address" required />
      <select name="religion"><option>Buddhist</option><option>Hindu</option><option>Muslim</option><option>Christian</option></select>
      <input name="password" type="password" required />
      <label><input type="checkbox" name="terms" defaultChecked /> I agree to the Terms and to receive promotional SMS and to share my data with partners</label>
      <button>Create account</button>
    </form>
  );
}
