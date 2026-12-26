import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "#/components/ProfileView";

export const Route = createFileRoute("/profile/$username")({
	component: UserProfilePage,
});

function UserProfilePage() {
	const { username } = Route.useParams();
	return <ProfileView username={username} />;
}
