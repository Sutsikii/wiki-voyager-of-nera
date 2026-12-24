import { Component, type ReactNode } from "react";

/** Si une page plante, le menu et le reste du site continuent de marcher. */
export class FiletDeSecurite extends Component<{ children: ReactNode }, { enPanne: boolean }> {
  override state = { enPanne: false };

  static getDerivedStateFromError() {
    return { enPanne: true };
  }

  override render() {
    if (!this.state.enPanne) return this.props.children;
    return (
      <div className="in page">
        <p>Cette page n'a pas pu s'afficher. Recharge le site, ou choisis une autre page dans le menu.</p>
      </div>
    );
  }
}
