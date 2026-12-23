import { useAuth } from '../context/AuthContext'
import ReviewCandidates from './recruiter/ReviewCandidates'
import SeekerDiscover from './SeekerDiscover'

export default function Discover() {
  const { user } = useAuth()
  return user?.role === 'recruiter' ? <ReviewCandidates /> : <SeekerDiscover />
}
