// If one component throws, the page must never go blank: show a short message
// and a reload button instead, and keep the rest of the shop usable.
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode; label?: string }
interface State { failed: boolean }

export class Safe extends Component<Props, State> {
    state: State = { failed: false };

    static getDerivedStateFromError(): State {
        return { failed: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        // Kept for the console only; nothing is sent anywhere.
        console.error('Goldy UI error', error, info?.componentStack);
    }

    render() {
        if (this.state.failed) {
            return (
                <div role="alert" style={{ padding: '28px 20px', textAlign: 'center', color: '#0e5f63' }}>
                    <p style={{ fontWeight: 700, marginBottom: 12 }}>حصلت مشكلة في الجزء ده، باقي الموقع شغال.</p>
                    <button
                        type="button"
                        className="seab-btn seab-btn-teal"
                        onClick={() => { this.setState({ failed: false }); location.reload(); }}
                    >إعادة تحميل</button>
                </div>
            );
        }
        return this.props.children;
    }
}
