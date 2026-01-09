import React, {createContext, useContext, useState, ReactNode} from 'react';

// Context Type
interface UserContextType {
    user: {name:string; email:string, password:string} | null;
    login: (user: {name:string, email:string, password:string}) =>void
    logout: ()=>void
}

// Create context
const UserContext = createContext<UserContextType|undefined>(undefined)

// Custom hook for context consumption
export const useUser = () => {
    const context = useContext(UserContext)
    if(!context){
        throw new Error('useUser must be used within a UserProvider')
    }
    return context;
}

// Provider

export const UserProvider: React.FC<{children: ReactNode}> = ({children})=>{
    const [user, setUser] = useState<{name: string, email:string, password:string} | null>(null)

    const login = (userData: {name:string, email:string, password:string})=>{
        setUser(userData)
    }

    const logout = () =>{
        setUser(null);
    }

    return (
        <UserContext.Provider value={{user, login, logout}}>
            {children}
        </UserContext.Provider>
    )
}
