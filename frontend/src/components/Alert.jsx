export default function Alert({ message }) {
    return message ? <div className="alert alert-danger" role="alert">{message}</div> : null;
}
