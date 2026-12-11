import { getUsers } from "@/lib/api/users-server";



const AdminUsersPage = async() => {
    const users = await getUsers()
    console.log(users);
    return (
        <div>
            
        </div>
    );
};

export default AdminUsersPage;