import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "#/components/ProfileView";
import { CURRENT_USER_USERNAME } from "#/data/mock-data";

export const Route = createFileRoute("/profile/")({
	component: OwnProfilePage,
});

function OwnProfilePage() {
	return <ProfileView username={CURRENT_USER_USERNAME} />;
}
