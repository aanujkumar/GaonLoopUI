import { Routes, Route } from 'react-router-dom';
import { ENTITIES } from './data/seed';
import Layout from './components/layout/Layout';
import AdminLayout from './components/admin/AdminLayout';
import Home from './pages/Home';
import ListPage from './pages/ListPage';
import VillageProfile from './pages/VillageProfile';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import UserListings from './pages/UserListings';
import Dashboard from './pages/Dashboard';
import ListingsManager from './pages/ListingsManager';
import UsersManager from './pages/UsersManager';
import ListingPage from './pages/ListingPage';
import Inbox from './pages/Inbox';
import Notifications from './pages/Notifications';
import NeedsGuide from './pages/NeedsGuide';
import NotFound from './pages/NotFound';
import PublicProfile from './pages/PublicProfile';
import ServiceFinder from './pages/ServiceFinder';
import PostRequirement from './pages/PostRequirement';
import Bookings from './pages/Bookings';
import AddVillage from './pages/AddVillage';
import Feed, { FeedPost } from './pages/Feed';
import Complaints, { ComplaintDetail } from './pages/Complaints';
import FarmerCorner from './pages/FarmerCorner';
import MyActivity from './pages/MyActivity';
import AdminModeration from './pages/AdminModeration';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {Object.keys(ENTITIES).map((k) => <Route key={k} path={`/${k}`} element={<ListPage key={k} entity={k} />} />)}
        <Route path="/village/:slug" element={<VillageProfile />} />
        <Route path="/needs" element={<NeedsGuide />} />
        <Route path="/finder" element={<ServiceFinder />} />
        <Route path="/post-requirement" element={<PostRequirement />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/village-new" element={<AddVillage />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/feed/:id" element={<FeedPost />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/complaints/:id" element={<ComplaintDetail />} />
        <Route path="/farmer" element={<FarmerCorner />} />
        <Route path="/my-activity" element={<MyActivity />} />
        <Route path="/user/:id" element={<PublicProfile />} />
        <Route path="/listing/:id" element={<ListingPage />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-requests" element={<UserListings mode="mine" />} />
        <Route path="/saved" element={<UserListings mode="saved" />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="listings" element={<ListingsManager />} />
          <Route path="users" element={<UsersManager />} />
          <Route path="moderation" element={<AdminModeration />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
