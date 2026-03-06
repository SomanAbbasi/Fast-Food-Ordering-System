import React from 'react';
import { ChefHat, Clock, MapPin, Award, Users, ArrowRight, Heart, Utensils, Phone, Mail, Star, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import kitchenImage from '../assets/homepage/homepage.png';

const About = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-[#e11d48] selection:text-white pb-20 font-sans">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-[#0a0a0c] pt-32 pb-20 lg:pt-48 lg:pb-32 border-b border-[#27272a]">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="absolute right-0 top-0 w-96 h-96 bg-[#e11d48] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
           <div className="absolute left-0 bottom-0 w-72 h-72 bg-blue-600 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#16161a] text-[#e11d48] text-sm font-bold tracking-wider uppercase mb-8 border border-[#27272a]">
            <ChefHat size={16} />
            <span>Since 2024</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight tracking-tight">
            Redefining <span className="text-[#e11d48]">Fast Food</span> <br />
            With Culinary Excellence
          </h1>
          
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            We believe fast food doesn't have to mean compromised quality. 
            Experience gourmet flavors, premium ingredients, and lightning-fast service 
            in an atmosphere designed for the modern food lover.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <Link to="/menu" className="group px-8 py-4 bg-[#e11d48] hover:bg-[#be123c] text-white rounded-full font-bold transition-all flex items-center gap-2 shadow-lg shadow-[#e11d48]/20">
                Explore Menu
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
             </Link>
             <Link to="/contact" className="px-8 py-4 bg-[#16161a] hover:bg-[#27272a] text-white rounded-full font-bold transition-all border border-[#27272a]">
                Contact Us
             </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-6 -mt-16 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Happy Customers', value: '50k+', icon: Users },
            { label: 'Experience Years', value: '15+', icon: Clock },
            { label: 'Menu Items', value: '80+', icon: Utensils },
            { label: 'Average Rating', value: '4.9', icon: Star },
          ].map((stat, index) => (
             <div key={index} className="bg-[#16161a] p-6 rounded-2xl border border-[#27272a] shadow-xl text-center group hover:border-[#e11d48]/50 transition-colors">
                <div className="inline-flex p-3 rounded-xl bg-[#27272a] text-[#e11d48] mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon size={24} />
                </div>
                <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
             </div>
          ))}
        </div>
      </div>

      {/* Philosophy Section */}
      <div className="py-24 bg-[#0a0a0c]">
        <div className="container mx-auto px-6">
           <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="order-2 lg:order-1 relative">
                 <div className="absolute inset-0 bg-gradient-to-tr from-[#e11d48] to-[#16161a] rounded-3xl blur-2xl opacity-20"></div>
                 <div className="relative rounded-3xl overflow-hidden border border-[#27272a] aspect-square group">
                    <img 
                      src={kitchenImage} 
                      alt="Culinary Excellence" 
                      className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-transparent to-transparent opacity-90"></div>
                 </div>
                 
                 {/* Floating card */}
                 <div className="absolute -bottom-6 -right-6 bg-[#16161a] p-6 rounded-xl border border-[#27272a] shadow-2xl max-w-xs z-10 hidden md:block">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-full bg-[#e11d48]/10 flex items-center justify-center text-[#e11d48]">
                          <CheckCircle2 size={24} />
                       </div>
                       <div>
                          <p className="text-sm text-gray-400">Quality Assured</p>
                          <p className="text-lg font-bold text-white">Daily Fresh</p>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="order-1 lg:order-2 space-y-8">
                 <h2 className="text-3xl md:text-5xl font-bold leading-tight">
                    Not Just Food, <br />
                    It's an <span className="text-[#e11d48]">Experience</span>
                 </h2>
                 <p className="text-gray-400 text-lg leading-relaxed">
                    Our philosophy is simple: source the finest ingredients, hire the most passionate chefs, and serve it all with a smile. We've optimized every step of our process to ensure that "fast" never means "rushed".
                 </p>
                 
                 <div className="space-y-6">
                    {[
                       { title: 'Fresh Ingredients', desc: 'Daily sourced produce from local farmers.', icon: Heart },
                       { title: 'Master Chefs', desc: 'Culinary experts with years of fine dining experience.', icon: ChefHat },
                       { title: 'Sustainable Packaging', desc: '100% eco-friendly materials for a better planet.', icon: Award }
                    ].map((item, i) => (
                       <div key={i} className="flex gap-4 p-4 rounded-xl hover:bg-[#16161a] transition-colors border border-transparent hover:border-[#27272a]">
                          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#16161a] flex items-center justify-center text-[#e11d48] border border-[#27272a]">
                             <item.icon size={20} />
                          </div>
                          <div>
                             <h4 className="text-xl font-bold text-white mb-1">{item.title}</h4>
                             <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      </div>
      
      {/* Contact / Location Preview */}
      <div className="py-20 border-t border-[#16161a] bg-[#0a0a0c]">
        <div className="container mx-auto px-6">
           <div className="bg-[#16161a] rounded-3xl p-8 md:p-12 border border-[#27272a] relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-[#e11d48] rounded-full blur-3xl opacity-5 -translate-y-1/2 translate-x-1/2"></div>
             
             <div className="grid md:grid-cols-2 gap-12">
                <div>
                   <h3 className="text-3xl font-bold mb-6">Visit Our Kitchen</h3>
                   <p className="text-gray-400 mb-8 max-w-md text-lg">
                      Come say hi! We love meeting our customers and sharing our passion for great food.
                   </p>
                   <div className="space-y-6">
                      <div className="flex items-start gap-4 text-gray-300 group">
                         <div className="w-10 h-10 rounded-lg bg-[#27272a] flex items-center justify-center text-[#e11d48] group-hover:bg-[#e11d48] group-hover:text-white transition-colors">
                            <MapPin size={20} />
                         </div>
                         <div>
                            <p className="font-semibold text-white">Location</p>
                            <p className="text-sm text-gray-400">123 Gourmet Avenue, Food District, NY</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-4 text-gray-300 group">
                         <div className="w-10 h-10 rounded-lg bg-[#27272a] flex items-center justify-center text-[#e11d48] group-hover:bg-[#e11d48] group-hover:text-white transition-colors">
                            <Phone size={20} />
                         </div>
                         <div>
                            <p className="font-semibold text-white">Call Us</p>
                            <p className="text-sm text-gray-400">+1 (555) 123-4567</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-4 text-gray-300 group">
                         <div className="w-10 h-10 rounded-lg bg-[#27272a] flex items-center justify-center text-[#e11d48] group-hover:bg-[#e11d48] group-hover:text-white transition-colors">
                             <Mail size={20} />
                         </div>
                         <div>
                            <p className="font-semibold text-white">Email Us</p>
                            <p className="text-sm text-gray-400">hello@fastfood.com</p>
                         </div>
                      </div>
                   </div>
                </div>
                
                <div className="bg-[#0a0a0c] p-8 rounded-2xl border border-[#27272a] flex flex-col justify-center">
                   <h4 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Clock className="text-[#e11d48]" size={20} />
                      Opening Hours
                   </h4>
                   <ul className="space-y-4">
                      <li className="flex justify-between items-center border-b border-[#27272a] pb-4 last:border-0 last:pb-0">
                         <span className="text-gray-400">Mon - Fri</span>
                         <span className="text-white font-bold bg-[#16161a] px-3 py-1 rounded-lg text-sm">10:00 AM - 10:00 PM</span>
                      </li>
                      <li className="flex justify-between items-center border-b border-[#27272a] pb-4 last:border-0 last:pb-0">
                         <span className="text-gray-400">Saturday</span>
                         <span className="text-white font-bold bg-[#16161a] px-3 py-1 rounded-lg text-sm">11:00 AM - 11:00 PM</span>
                      </li>
                      <li className="flex justify-between items-center border-b border-[#27272a] pb-4 last:border-0 last:pb-0">
                         <span className="text-gray-400">Sunday</span>
                         <span className="text-white font-bold bg-[#16161a] px-3 py-1 rounded-lg text-sm">11:00 AM - 9:00 PM</span>
                      </li>
                   </ul>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default About;
