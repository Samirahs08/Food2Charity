import { Link } from "react-router-dom";
import { FiHeart, FiGithub, FiTwitter, FiInstagram } from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="bg-gray-900 pt-16 pb-8 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Col */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                F2C
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                Food2Charity
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Empowering communities to share surplus food, reduce waste, and ensure no one goes to bed hungry. Join our mission today.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-500 hover:text-white transition-all transform hover:-translate-y-1">
                <FiTwitter size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-500 hover:text-white transition-all transform hover:-translate-y-1">
                <FiInstagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-500 hover:text-white transition-all transform hover:-translate-y-1">
                <FiGithub size={18} />
              </a>
            </div>
          </div>

          {/* Links Col 1 */}
          <div>
            <h3 className="text-white font-semibold mb-5 text-lg">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Home</Link></li>
              <li><Link to="/available-foods" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Available Foods</Link></li>
              <li><Link to="/login" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Sign In</Link></li>
              <li><Link to="/register" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Create Account</Link></li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div>
            <h3 className="text-white font-semibold mb-5 text-lg">Resources</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">How it Works</a></li>
              <li><a href="#" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Food Safety Guidelines</a></li>
              <li><a href="#" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Community Standards</a></li>
              <li><a href="#" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Help Center</a></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h3 className="text-white font-semibold mb-5 text-lg">Contact Us</h3>
            <ul className="space-y-3">
              <li className="text-gray-400 text-sm">Email: support@food2charity.org</li>
              <li className="text-gray-400 text-sm">Phone: +1 (555) 123-4567</li>
              <li className="text-gray-400 text-sm leading-relaxed mt-4">
                123 Hope Street, <br/>
                Compassion City, CA 90001
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} Food2Charity. All rights reserved.
          </p>
          <div className="flex items-center text-sm text-gray-500 gap-1">
            Made with <FiHeart className="text-red-500" /> for the community
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
