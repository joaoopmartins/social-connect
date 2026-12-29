import defaultProfile from '../assets/default.png';

export default function Avatar({ size = 40 }) {
    return <img src={defaultProfile} className="rounded-circle flex-shrink-0" width={size} height={size} alt="" />;
}
