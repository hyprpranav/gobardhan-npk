// Optional firebase module. Uses localStorage if not available.
class FirebaseFallback {
    constructor() {
        this.isAvailable = typeof firebase !== 'undefined';
        if (!this.isAvailable) {
            console.warn("Firebase not loaded. Falling back to local storage.");
        }
    }
}
const fb = new FirebaseFallback();
