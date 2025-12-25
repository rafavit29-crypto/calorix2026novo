
import React, { useState } from 'react';
import { AppState, Post, Comment, User, Notification } from '../types';
import { Heart, MessageCircle, Share2, Award, Image as ImageIcon, Video, Send, MoreHorizontal, Bookmark, Flag, UserPlus, UserCheck, X, Compass, Bell, Shield, Layers, Grid, Check, Filter, Hash, Menu, CornerDownRight, Trash2, ChevronDown } from 'lucide-react';

interface CommunityProps {
  state: AppState;
  toggleLike: (postId: string) => void;
  createPost: (content: string, media?: { type: 'image' | 'video', data: string }, category?: string) => void;
  deletePost?: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  deleteComment?: (postId: string, commentId: string) => void;
  addReply?: (postId: string, commentId: string, content: string) => void; 
  toggleCommentLike?: (postId: string, commentId: string) => void; 
  toggleSave: (postId: string) => void;
  reportPost: (postId: string) => void;
  toggleFollow: (userId: string) => void;
  user?: User; 
  notifications?: Notification[];
  onEditProfile?: () => void;
}

type View = 'feed' | 'profile' | 'saved' | 'notifications' | 'guidelines';
type Category = 'all' | 'motivation' | 'recipes' | 'tips';

interface CommentItemProps {
  comment: Comment;
  postId: string;
  depth?: number;
  toggleCommentLike?: (postId: string, commentId: string) => void;
  onReply: (commentId: string, author: string) => void;
  onDeleteComment?: (postId: string, commentId: string) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, postId, depth = 0, toggleCommentLike, onReply, onDeleteComment }) => (
  <div className={`flex gap-3 mb-4 ${depth > 0 ? 'ml-8 relative' : ''}`}>
     {depth > 0 && (
       <div className="absolute -left-5 top-0 w-4 h-4 border-l-2 border-b-2 border-gray-100 rounded-bl-xl"></div>
     )}
     <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs overflow-hidden flex-shrink-0 border border-gray-200">
        {comment.avatar.includes('data:image') ? <img src={comment.avatar} className="w-full h-full object-cover" alt="avatar" /> : comment.avatar}
     </div>
     <div className="flex-1 min-w-0">
        <div className="bg-gray-50 p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 group relative">
           <div className="flex justify-between items-baseline mb-1">
             <span className="text-xs font-bold text-gray-800">{comment.author}</span>
             <span className="text-[10px] text-gray-400">{new Date(comment.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
           </div>
           <p className="text-sm text-gray-700 leading-snug break-words">{comment.content}</p>
           
           {comment.authorId === 'me' && onDeleteComment && (
             <button 
                onClick={() => onDeleteComment(postId, comment.id)}
                className="absolute top-2 right-2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                title="Excluir comentário"
             >
                <Trash2 size={12} />
             </button>
           )}
        </div>
        <div className="flex gap-4 mt-1.5 ml-2">
           <button 
              onClick={() => toggleCommentLike && toggleCommentLike(postId, comment.id)}
              className={`text-[11px] font-bold flex items-center gap-1 transition-colors ${comment.isLiked ? 'text-pink-500' : 'text-gray-400 hover:text-pink-500'}`}
           >
              <Heart size={12} fill={comment.isLiked ? "currentColor" : "none"} /> {comment.likes > 0 ? comment.likes : 'Curtir'}
           </button>
           <button 
              onClick={() => onReply(comment.id, comment.author)}
              className="text-[11px] font-bold text-gray-400 hover:text-primary transition-colors"
           >
              Responder
           </button>
        </div>
        
        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
           <div className="mt-3">
             {comment.replies.map(reply => (
                <CommentItem 
                  key={reply.id} 
                  comment={reply} 
                  postId={postId} 
                  depth={depth + 1} 
                  toggleCommentLike={toggleCommentLike}
                  onReply={onReply}
                  onDeleteComment={onDeleteComment}
                />
             ))}
           </div>
        )}
     </div>
  </div>
);

const Community: React.FC<CommunityProps> = ({ 
  state, 
  toggleLike, 
  createPost, 
  deletePost,
  addComment, 
  deleteComment,
  addReply,
  toggleCommentLike,
  toggleSave, 
  reportPost, 
  toggleFollow,
  user,
  notifications = [],
  onEditProfile
}) => {
  const [currentView, setCurrentView] = useState<View>('feed');
  const [newPostText, setNewPostText] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<string>('motivation');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [mediaPreview, setMediaPreview] = useState<{ type: 'image' | 'video', data: string } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  
  const [activeCommentPost, setActiveCommentPost] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<{commentId: string, author: string} | null>(null);

  const [viewingProfile, setViewingProfile] = useState<{name: string, avatar: string, id: string, bio: string} | null>(null);

  const categories = [
    { id: 'all', label: 'Todos' },
    { id: 'motivation', label: 'Motivação' },
    { id: 'recipes', label: 'Receitas' },
    { id: 'tips', label: 'Dicas' },
  ];

  const menuItems = [
    { id: 'feed', icon: Layers, label: 'Feed Principal' },
    { id: 'saved', icon: Bookmark, label: 'Salvos' },
    { id: 'notifications', icon: Bell, label: 'Notificações', badge: notifications.filter(n => !n.read).length },
    { id: 'profile', icon: Grid, label: 'Meu Perfil' },
    { id: 'guidelines', icon: Shield, label: 'Diretrizes' },
  ];

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview({ type, data: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostSubmit = () => {
    if (!newPostText.trim() && !mediaPreview) return;
    createPost(newPostText, mediaPreview || undefined, newPostCategory);
    setNewPostText('');
    setMediaPreview(null);
    setNewPostCategory('motivation');
  };

  const handleCommentSubmit = (postId: string) => {
    if (!commentText.trim()) return;
    if (replyingTo && addReply) {
      addReply(postId, replyingTo.commentId, commentText);
      setReplyingTo(null);
    } else {
      addComment(postId, commentText);
    }
    setCommentText('');
  };

  const handleDeletePost = (postId: string) => {
    if (window.confirm('Tem certeza que deseja excluir? Esta ação é irreversível.')) {
      setActiveMenuId(null);
      if (deletePost) {
        deletePost(postId);
      }
    }
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    if (window.confirm('Tem certeza que deseja excluir? Esta ação é irreversível.')) {
      if (deleteComment) {
        deleteComment(postId, commentId);
      }
    }
  };

  const handleReportPost = (postId: string) => {
    reportPost(postId);
    setActiveMenuId(null);
  };

  const handleShare = async (post: Post) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post de ${post.author} no Calorix`,
          text: post.content,
          url: window.location.href 
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      alert('Link copiado para a área de transferência!');
    }
    setActiveMenuId(null);
  };

  const openProfile = (post: Post) => {
    setViewingProfile({
      name: post.author,
      avatar: post.avatar,
      id: post.authorId || 'u0',
      bio: 'Entusiasta de vida saudável, treinos funcionais e receitas fit. Em busca da melhor versão! ✨'
    });
  };

  const isFollowing = (userId: string) => state.user.following.includes(userId);

  const getPosts = () => {
    let posts = state.communityPosts;
    if (currentView === 'profile') posts = posts.filter(p => p.authorId === 'me');
    else if (currentView === 'saved') posts = posts.filter(p => p.isSaved);
    
    if (selectedCategory !== 'all') posts = posts.filter(p => p.category === selectedCategory);
    return posts;
  };

  const displayedPosts = getPosts();

  const getCategoryLabel = (cat?: string) => categories.find(c => c.id === cat)?.label || 'Dicas';

  const renderPost = (post: Post) => (
    <div key={post.id} className="bg-white rounded-[24px] shadow-sm border border-gray-100 mb-6 animate-slide-up transition-all hover:shadow-md relative">
      {/* Post Header */}
      <div className="p-4 flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div 
            onClick={() => openProfile(post)}
            className="w-11 h-11 bg-pink-50 rounded-full flex items-center justify-center text-xl cursor-pointer border-2 border-white shadow-sm overflow-hidden flex-shrink-0"
          >
            {post.avatar.includes('data:image') ? <img src={post.avatar} className="w-full h-full object-cover" alt="avatar" /> : post.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
               <h4 onClick={() => openProfile(post)} className="font-bold text-gray-900 text-sm cursor-pointer hover:underline">{post.author}</h4>
               {post.authorId !== 'me' && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFollow(post.authorId!);
                    }}
                    className={`text-[10px] font-bold px-3 py-1 rounded-full transition-colors flex items-center gap-1 ${
                       isFollowing(post.authorId!) 
                         ? 'bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 border border-gray-200' 
                         : 'bg-primary text-white hover:bg-primary-dark shadow-sm shadow-green-100'
                    }`}
                  >
                    {isFollowing(post.authorId!) ? (
                        <>Seguindo</>
                    ) : (
                        <>Seguir</>
                    )}
                  </button>
               )}
            </div>
            <div className="flex items-center gap-2">
               <span className="text-xs text-gray-400">{new Date(post.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
               {post.category && (
                  <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full uppercase font-bold tracking-wide border border-gray-100">
                    {getCategoryLabel(post.category)}
                  </span>
               )}
            </div>
          </div>
        </div>
        
        {/* Menu de Opções (Três Pontos) */}
        <div className="relative">
          <button 
            onClick={() => setActiveMenuId(activeMenuId === post.id ? null : post.id)} 
            className="text-gray-300 hover:text-gray-500 p-2 transition-colors rounded-full hover:bg-gray-50"
          >
            <MoreHorizontal size={20} />
          </button>
          
          {activeMenuId === post.id && (
            <>
              {/* Overlay invisível para fechar ao clicar fora - z-40 */}
              <div className="fixed inset-0 z-40" onClick={() => setActiveMenuId(null)}></div>
              
              <div className="absolute right-0 top-10 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 animate-fade-in overflow-hidden ring-1 ring-black/5">
                {post.authorId === 'me' ? (
                  <>
                    <button 
                      onClick={() => handleDeletePost(post.id)}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-[#E5484D] bg-[#FFF5F5] hover:bg-[#FFEBEB] flex items-center gap-3 transition-colors border-b border-gray-50"
                    >
                      <Trash2 size={20} strokeWidth={2.5} />
                      Excluir Publicação
                    </button>
                    <button 
                      onClick={() => handleShare(post)}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-[#343A40] hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <Share2 size={20} className="text-[#64748B]" strokeWidth={2} />
                      Compartilhar Post
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => handleReportPost(post.id)}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors border-b border-gray-50"
                    >
                      <Flag size={18} className="text-gray-400" />
                      Denunciar Publicação
                    </button>
                    <button 
                      onClick={() => handleShare(post)}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <Share2 size={18} className="text-gray-400" />
                      Compartilhar Post
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Content */}
      <div className="px-5 pb-3">
        <p className="text-gray-800 text-sm leading-relaxed mb-3 whitespace-pre-wrap font-medium">{post.content}</p>
      </div>
      
      {/* Media */}
      {(post.image || post.video) && (
        <div className="w-full bg-gray-50 border-y border-gray-50 relative overflow-hidden">
           {post.image && (
             <div className="max-h-[500px] w-full flex items-center justify-center bg-gray-100">
                <img src={post.image} alt="Post" className="max-w-full max-h-[500px] object-contain" />
             </div>
           )}
           {post.video && (
             <video src={post.video} controls className="w-full max-h-[500px] bg-black" />
           )}
        </div>
      )}

      {/* Actions */}
      <div className="p-3 px-4 flex items-center justify-between border-t border-gray-50 mt-2">
        <div className="flex gap-4">
          <button 
            onClick={() => toggleLike(post.id)}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg transition-colors group ${post.isLiked ? 'text-pink-500 bg-pink-50' : 'text-gray-500 hover:bg-gray-50'}`}
          >
              <Heart size={20} className={`transition-transform group-active:scale-125 ${post.isLiked ? 'fill-pink-500' : ''}`} /> 
              <span className="text-sm font-bold">{post.likes > 0 ? post.likes : ''}</span>
          </button>
          <button 
            onClick={() => setActiveCommentPost(activeCommentPost === post.id ? null : post.id)}
            className="flex items-center gap-1.5 py-1 px-2 rounded-lg text-gray-500 hover:bg-gray-50 hover:text-primary transition-colors"
          >
              <MessageCircle size={20} /> 
              <span className="text-sm font-bold">{post.commentsCount > 0 ? post.commentsCount : ''}</span>
          </button>
          <button 
            onClick={() => handleShare(post)}
            className="flex items-center gap-1.5 py-1 px-2 rounded-lg text-gray-500 hover:bg-gray-50 hover:text-primary transition-colors"
          >
              <Share2 size={20} />
          </button>
        </div>
        <button onClick={() => toggleSave(post.id)} className={`p-2 rounded-lg transition-colors ${post.isSaved ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:bg-gray-50'}`}>
            <Bookmark size={20} fill={post.isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Comments Section */}
      {activeCommentPost === post.id && (
        <div className="bg-gray-50/50 p-4 border-t border-gray-100 animate-fade-in rounded-b-[24px]">
          <div className="space-y-1 mb-4 max-h-80 overflow-y-auto custom-scrollbar">
            {post.comments.length === 0 && (
                <div className="text-center py-6 text-gray-400">
                    <MessageCircle className="mx-auto mb-2 opacity-20" size={32} />
                    <p className="text-xs">Seja a primeira a comentar!</p>
                </div>
            )}
            {post.comments.map(comment => (
               <CommentItem 
                 key={comment.id} 
                 comment={comment} 
                 postId={post.id} 
                 toggleCommentLike={toggleCommentLike}
                 onReply={(id, author) => setReplyingTo({commentId: id, author})}
                 onDeleteComment={handleDeleteComment}
               />
            ))}
          </div>
          
          <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
            {replyingTo && (
              <div className="flex justify-between items-center bg-blue-50 px-3 py-2 rounded-xl text-xs text-blue-600 mb-1 animate-slide-up">
                 <span className="flex items-center gap-2 font-bold"><CornerDownRight size={14} /> Respondendo a {replyingTo.author}</span>
                 <button onClick={() => setReplyingTo(null)} className="p-1 hover:bg-blue-100 rounded-full"><X size={14} /></button>
              </div>
            )}
            <div className="flex gap-2">
              <input 
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCommentSubmit(post.id)}
                placeholder={replyingTo ? "Escreva sua resposta..." : "Escreva um comentário..."}
                className="flex-1 bg-white border border-gray-200 rounded-2xl px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
                autoFocus={!!replyingTo}
              />
              <button 
                onClick={() => handleCommentSubmit(post.id)}
                disabled={!commentText.trim()}
                className="p-3 bg-primary text-white rounded-xl shadow-md hover:bg-primary-dark disabled:opacity-50 disabled:shadow-none transition-all"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const hasPostContent = newPostText.trim() !== '' || mediaPreview !== null;

  return (
    <div className="flex flex-col xl:flex-row gap-8 pb-24 animate-fade-in relative max-w-7xl mx-auto w-full px-0 lg:px-4">
      
      {/* MOBILE MENU HEADER */}
      <div className="xl:hidden w-full sticky top-0 z-30 mb-2 px-2 pt-2">
          <div className="flex items-center justify-between bg-white/90 backdrop-blur-xl p-3 rounded-2xl shadow-sm border border-gray-100 ring-1 ring-black/5">
             <div className="flex items-center gap-2 text-gray-800 pl-2">
                {React.createElement(menuItems.find(i => i.id === currentView)?.icon || Layers, { size: 20, className: "text-primary" })}
                <span className="font-bold tracking-tight">{menuItems.find(i => i.id === currentView)?.label}</span>
             </div>
             <button 
               onClick={() => setMobileMenuOpen(true)}
               className="p-2.5 bg-gray-50 text-gray-600 rounded-xl hover:bg-primary hover:text-white transition-all active:scale-90"
             >
               <Menu size={20} />
             </button>
          </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
         <div className="fixed inset-0 z-[100] xl:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setMobileMenuOpen(false)}></div>
            <div className="absolute top-0 right-0 bottom-0 w-[85%] max-w-[320px] bg-white shadow-2xl p-6 animate-slide-left flex flex-col z-50 overflow-y-auto">
                <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
                   <h3 className="text-lg font-bold text-gray-800">Menu</h3>
                   <button onClick={() => setMobileMenuOpen(false)} className="p-2 bg-gray-50 rounded-full text-gray-500 hover:bg-gray-100">
                     <X size={20} />
                   </button>
                </div>
                
                {user && (
                  <div className="mb-6 bg-gray-50 p-4 rounded-2xl flex items-center gap-3 border border-gray-100">
                     <div className="w-12 h-12 rounded-full bg-white border border-gray-200 overflow-hidden flex-shrink-0">
                        {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" /> : '👤'}
                     </div>
                     <div>
                        <p className="font-bold text-gray-900 text-sm">{user.name}</p>
                        <p className="text-xs text-gray-500">Nível {user.level} • {user.points} pts</p>
                     </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                   {menuItems.map((item) => (
                      <button
                          key={item.id}
                          onClick={() => { setCurrentView(item.id as View); setMobileMenuOpen(false); }}
                          className={`
                            flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all
                            ${currentView === item.id 
                              ? 'bg-primary-light text-primary font-bold shadow-sm' 
                              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}
                          `}
                       >
                          <item.icon size={20} />
                          <span>{item.label}</span>
                          {item.badge ? (
                            <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">{item.badge}</span>
                          ) : null}
                       </button>
                   ))}
                </div>

                {/* Mobile Trending Section */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                   <h4 className="font-bold text-gray-400 text-xs uppercase tracking-wide mb-4">Em Alta</h4>
                   <div className="space-y-2">
                      {[
                          { tag: 'Desafio 30 Dias', posts: '2.4k' },
                          { tag: 'Receitas Low Carb', posts: '1.8k' },
                          { tag: 'Jejum', posts: '950' },
                      ].map((topic, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 cursor-pointer group">
                             <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-md bg-orange-50 text-orange-500 flex items-center justify-center text-[10px] font-bold">#</span>
                                <span className="text-sm text-gray-600 font-medium group-hover:text-primary">{topic.tag}</span>
                             </div>
                             <span className="text-[10px] text-gray-400">{topic.posts}</span>
                          </div>
                      ))}
                   </div>
                </div>
            </div>
         </div>
      )}

      {/* MAIN FEED CONTENT */}
      <div className="flex-1 min-w-0 max-w-[700px] mx-auto w-full px-4 lg:px-0">
        
        {currentView === 'feed' && (
          <div className="space-y-6">
            
            {/* Create Post Card */}
            <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-6 sm:p-8 transition-shadow hover:shadow-md">
              <div className="flex flex-col items-center">
                  <div className="flex gap-4 w-full mb-6">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex-shrink-0 border border-gray-200 overflow-hidden shadow-sm">
                        {state.user.avatar ? <img src={state.user.avatar} className="w-full h-full object-cover" alt="avatar" /> : <div className="w-full h-full flex items-center justify-center">👤</div>}
                      </div>
                      <div className="flex-1">
                        <textarea
                          value={newPostText}
                          onChange={e => setNewPostText(e.target.value)}
                          placeholder="No que você está pensando hoje? 💭"
                          className="w-full bg-transparent p-0 outline-none text-gray-700 resize-none h-20 placeholder-gray-300 font-medium text-lg leading-relaxed"
                        />
                      </div>
                  </div>
                    
                  {mediaPreview && (
                    <div className="relative mb-6 rounded-2xl overflow-hidden bg-black max-h-72 w-full group shadow-lg border border-gray-100">
                        <button 
                          onClick={() => setMediaPreview(null)}
                          className="absolute top-4 right-4 bg-black/60 text-white p-2 rounded-full hover:bg-red-500 transition-colors z-10 backdrop-blur-md"
                        >
                          <X size={16} />
                        </button>
                        {mediaPreview.type === 'image' ? (
                          <img src={mediaPreview.data} className="w-full object-cover" alt="preview" />
                        ) : (
                          <video src={mediaPreview.data} controls className="w-full" />
                        )}
                    </div>
                  )}

                  {/* ACTION BAR */}
                  <div className="flex flex-col items-center gap-5 w-full">
                      {/* Sub-actions Group */}
                      <div className="flex flex-wrap justify-center gap-3 w-full border-t border-gray-50 pt-6">
                          <label className="cursor-pointer bg-[#F3F4F6] text-[#64748B] hover:bg-gray-200 transition-all flex items-center gap-2.5 text-sm font-bold px-5 py-2.5 rounded-2xl active:scale-95">
                              <ImageIcon size={18} className="opacity-80" /> 
                              <span>Foto</span>
                              <input type="file" accept="image/*" className="hidden" onChange={e => handleMediaUpload(e, 'image')} />
                          </label>
                          <label className="cursor-pointer bg-[#F3F4F6] text-[#64748B] hover:bg-gray-200 transition-all flex items-center gap-2.5 text-sm font-bold px-5 py-2.5 rounded-2xl active:scale-95">
                              <Video size={18} className="opacity-80" /> 
                              <span>Vídeo</span>
                              <input type="file" accept="video/*" className="hidden" onChange={e => handleMediaUpload(e, 'video')} />
                          </label>
                          <div className="relative group">
                            <select 
                              value={newPostCategory}
                              onChange={(e) => setNewPostCategory(e.target.value)}
                              className="appearance-none bg-[#F3F4F6] text-[#64748B] border-none text-sm font-bold rounded-2xl pl-5 pr-10 py-2.5 outline-none cursor-pointer hover:bg-gray-200 transition-all active:scale-95"
                            >
                              <option value="motivation">Motivação</option>
                              <option value="recipes">Receitas</option>
                              <option value="tips">Dicas</option>
                            </select>
                            <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none opacity-80" />
                          </div>
                      </div>

                      {/* PUBLISH BUTTON */}
                      <button 
                        onClick={handlePostSubmit}
                        disabled={!hasPostContent}
                        className={`w-full text-white py-4 rounded-[22px] font-bold text-lg shadow-xl shadow-gray-200 transition-all disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-3 active:scale-[0.98] mt-2 group ${hasPostContent ? 'bg-primary hover:bg-primary-dark' : 'bg-[#64748B] hover:bg-[#475569]'}`}
                      >
                        <span>Publicar</span>
                        <Send size={20} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </button>
                  </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar -mx-2 px-2">
               {categories.map(cat => (
                 <button
                   key={cat.id}
                   onClick={() => setSelectedCategory(cat.id as Category)}
                   className={`
                     px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border
                     ${selectedCategory === cat.id 
                        ? 'bg-gray-800 text-white border-gray-800 shadow-md transform scale-105' 
                        : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:bg-gray-50'}
                   `}
                 >
                   {cat.label}
                 </button>
               ))}
            </div>

            <div className="flex items-center gap-2 mb-4 px-2">
                <h3 className="font-bold text-gray-800 text-lg">Feed Recente</h3>
                <div className="h-px bg-gray-100 flex-1"></div>
            </div>

            {displayedPosts.length === 0 && (
                <div className="text-center py-12 bg-white rounded-[24px] border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                        <Filter size={32} />
                    </div>
                    <p className="text-gray-400 font-medium">Nenhum post encontrado nesta categoria.</p>
                </div>
            )}
            
            {displayedPosts.map(renderPost)}
          </div>
        )}

        {/* VIEW: PROFILE */}
        {currentView === 'profile' && user && (
          <div className="space-y-6 animate-fade-in">
             <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden relative">
                <div className="h-32 bg-gradient-to-r from-primary to-emerald-600"></div>
                <div className="px-6 pb-6 relative">
                   <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end -mt-12 mb-4">
                     <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg relative z-10">
                        <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-3xl overflow-hidden border border-gray-100">
                          {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" /> : '👤'}
                        </div>
                     </div>
                     <div className="mt-4 sm:mt-0">
                        <button 
                          onClick={onEditProfile} 
                          className="px-6 py-2.5 bg-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-200 transition-colors w-full sm:w-auto"
                        >
                          Editar Perfil
                        </button>
                     </div>
                   </div>
                   
                   <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                   <p className="text-gray-500 mb-6 flex items-center gap-2 text-sm">
                      <Award size={16} className="text-yellow-500" /> Membro Nível {user.level}
                   </p>
                   
                   <div className="grid grid-cols-3 gap-4 border-t border-gray-50 pt-4">
                      <div className="text-center sm:text-left">
                         <span className="block font-bold text-xl text-gray-800">{displayedPosts.length}</span>
                         <span className="text-xs text-gray-400 uppercase tracking-wide">Posts</span>
                      </div>
                      <div className="text-center sm:text-left border-l border-gray-50 pl-4">
                         <span className="block font-bold text-xl text-gray-800">12</span>
                         <span className="text-xs text-gray-400 uppercase tracking-wide">Seguidores</span>
                      </div>
                      <div className="text-center sm:text-left border-l border-gray-50 pl-4">
                         <span className="block font-bold text-xl text-gray-800">{user.following.length}</span>
                         <span className="text-xs text-gray-400 uppercase tracking-wide">Seguindo</span>
                      </div>
                   </div>
                </div>
             </div>
             
             <h3 className="font-bold text-gray-800 text-lg px-2 border-l-4 border-primary pl-3">Minhas Publicações</h3>
             {displayedPosts.length === 0 ? (
               <div className="bg-white rounded-[24px] p-10 text-center border border-dashed border-gray-200">
                  <p className="text-gray-400 mb-4">Você ainda não publicou nada.</p>
                  <button onClick={() => setCurrentView('feed')} className="bg-primary-light text-primary px-6 py-2 rounded-xl font-bold text-sm hover:bg-primary hover:text-white transition-all">
                      Criar primeiro post
                  </button>
               </div>
             ) : (
               displayedPosts.map(renderPost)
             )}
          </div>
        )}

        {/* VIEW: SAVED */}
        {currentView === 'saved' && (
           <div className="space-y-6 animate-fade-in">
             <h3 className="font-bold text-gray-800 text-lg px-2 border-l-4 border-yellow-500 pl-3">Posts Salvos</h3>
             {displayedPosts.length === 0 ? (
                <div className="bg-white rounded-[24px] p-12 text-center flex flex-col items-center border border-gray-100">
                   <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mb-4 text-yellow-500">
                      <Bookmark size={32} />
                   </div>
                   <h4 className="font-bold text-gray-800 mb-1">Nada salvo aqui</h4>
                   <p className="text-gray-400 text-sm">Salve posts interessantes para ler depois.</p>
                </div>
             ) : (
               displayedPosts.map(renderPost)
             )}
           </div>
        )}

        {/* VIEW: NOTIFICATIONS */}
        {currentView === 'notifications' && (
           <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
              <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                <h3 className="font-bold text-gray-800 text-lg">Notificações</h3>
                <span className="text-xs font-bold text-primary cursor-pointer hover:underline">Marcar como lidas</span>
              </div>
              <div className="divide-y divide-gray-50">
                 {notifications.length === 0 && (
                     <div className="p-12 text-center text-gray-400">
                         <Bell className="mx-auto mb-3 opacity-20" size={40} />
                         <p>Nenhuma notificação nova.</p>
                     </div>
                 )}
                 {notifications.map(n => (
                   <div key={n.id} className={`p-5 flex gap-4 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-blue-50/30' : ''}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 border border-white shadow-sm ${
                        n.type === 'like' ? 'bg-pink-100 text-pink-500' :
                        n.type === 'comment' ? 'bg-blue-100 text-blue-500' :
                        n.type === 'follow' ? 'bg-green-100 text-green-500' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                         {n.type === 'like' ? <Heart size={20} /> : 
                          n.type === 'comment' ? <MessageCircle size={20} /> :
                          n.type === 'follow' ? <UserPlus size={20} /> :
                          <Bell size={20} />}
                      </div>
                      <div className="flex-1">
                         <p className="text-sm font-medium text-gray-800 leading-snug mb-1">{n.message}</p>
                         <span className="text-xs text-gray-400">{new Date(n.timestamp).toLocaleDateString()} às {new Date(n.timestamp).toLocaleTimeString()}</span>
                      </div>
                      {!n.read && <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>}
                   </div>
                 ))}
              </div>
           </div>
        )}

        {/* VIEW: GUIDELINES */}
        {currentView === 'guidelines' && (
           <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 animate-fade-in">
              <div className="flex items-center gap-4 mb-8 border-b border-gray-50 pb-6">
                 <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                    <Shield size={32} />
                 </div>
                 <div>
                    <h2 className="text-2xl font-bold text-gray-900">Diretrizes da Comunidade</h2>
                    <p className="text-gray-500 text-sm">Mantendo nosso espaço seguro e saudável.</p>
                 </div>
              </div>
              
              <div className="space-y-6 text-gray-600">
                 <ul className="grid gap-4">
                    <li className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                       <Check size={24} className="text-green-500 flex-shrink-0 mt-0.5" />
                       <div>
                          <strong className="block text-gray-900 mb-1">Respeito e Empatia</strong>
                          <p className="text-sm leading-relaxed">Seja gentil. Não toleramos bullying, discursos de odio ou julgamentos. Estamos aqui para nos ajudar.</p>
                       </div>
                    </li>
                    <li className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                       <Check size={24} className="text-green-500 flex-shrink-0 mt-0.5" />
                       <div>
                          <strong className="block text-gray-900 mb-1">Conteúdo Saudável</strong>
                          <p className="text-sm leading-relaxed">Evite compartilhar dietas extremas ou conselhos médicos não verificados. Priorize a saúde.</p>
                       </div>
                    </li>
                    <li className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                       <Check size={24} className="text-green-500 flex-shrink-0 mt-0.5" />
                       <div>
                          <strong className="block text-gray-900 mb-1">Privacidade</strong>
                          <p className="text-sm leading-relaxed">Não compartilhe informações pessoais sensíveis suas ou de outras pessoas.</p>
                       </div>
                    </li>
                 </ul>
              </div>
           </div>
        )}

      </div>

      {/* RIGHT SIDEBAR */}
      <div className="hidden xl:block w-80 flex-shrink-0 space-y-6 sticky top-24 h-fit">
        
        {/* Navigation Menu */}
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-50 bg-gray-50/50">
             <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">Navegação</h3>
          </div>
          <div className="p-2">
            <div className="flex flex-col gap-1">
              {menuItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id as View)}
                    className={`
                      flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all relative
                      ${currentView === item.id 
                        ? 'bg-primary-light text-primary font-bold shadow-sm' 
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                    `}
                >
                    <item.icon size={18} strokeWidth={currentView === item.id ? 2.5 : 2} />
                    <span>{item.label}</span>
                    
                    {currentView === item.id && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-primary rounded-r-full"></div>
                    )}

                    {item.badge ? (
                      <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">{item.badge}</span>
                    ) : null}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* User Mini Profile */}
        {user && (
          <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden relative group cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentView('profile')}>
             <div className="h-24 bg-gradient-to-r from-primary to-emerald-600 opacity-90 group-hover:opacity-100 transition-opacity"></div>
             <div className="px-5 pb-5 text-center -mt-12 relative z-10">
                <div className="w-24 h-24 rounded-full bg-white p-1.5 mx-auto shadow-sm">
                   <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-100">
                     {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : '👤'}
                   </div>
                </div>
                <h3 className="font-bold text-gray-900 mt-2 text-lg">{user.name}</h3>
                <p className="text-xs text-gray-500 font-medium bg-gray-100 inline-block px-2 py-1 rounded-lg mt-1">Membro Nível {user.level}</p>
                
                <div className="flex justify-center gap-6 text-xs font-bold border-t border-gray-50 pt-4 mt-4">
                   <div className="text-center group-hover:text-primary transition-colors">
                     <span className="block text-gray-800 text-base">{user.points}</span>
                     <span className="text-gray-400 font-normal uppercase text-[10px]">Pontos</span>
                   </div>
                   <div className="w-px bg-gray-100"></div>
                   <div className="text-center group-hover:text-primary transition-colors">
                     <span className="block text-gray-800 text-base">{user.following.length}</span>
                     <span className="text-gray-400 font-normal uppercase text-[10px]">Seguindo</span>
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* Trending Topics */}
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-5">
           <h4 className="font-bold text-gray-800 text-sm mb-4 flex items-center gap-2">
              <Compass size={18} className="text-orange-500" /> Em Alta
           </h4>
           <div className="space-y-1">
              {[
                  { tag: 'Desafio 30 Dias', posts: '2.4k' },
                  { tag: 'Receitas Low Carb', posts: '1.8k' },
                  { tag: 'Jejum Intermitente', posts: '950' },
                  { tag: 'Yoga Matinal', posts: '500' }
              ].map((topic, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors group">
                     <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center font-bold text-xs group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
                            <Hash size={14} />
                         </div>
                         <span className="text-sm text-gray-600 font-medium group-hover:text-gray-900">{topic.tag}</span>
                     </div>
                     <span className="text-[10px] text-gray-400 font-medium">{topic.posts}</span>
                  </div>
              ))}
           </div>
        </div>
      </div>

      {/* Profile Modal (View Other User) */}
      {viewingProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setViewingProfile(null)}></div>
          <div className="bg-white w-full max-w-sm rounded-[30px] overflow-hidden relative z-10 animate-slide-up shadow-2xl">
             <div className="h-28 bg-gradient-to-r from-primary to-emerald-600"></div>
             <div className="px-6 pb-6 relative">
                <button onClick={() => setViewingProfile(null)} className="absolute top-4 right-4 bg-black/20 text-white p-2 rounded-full hover:bg-black/40 transition-colors backdrop-blur-sm">
                  <X size={16} />
                </button>
                <div className="w-24 h-24 rounded-full bg-white p-1.5 -mt-12 mb-3 shadow-lg mx-auto">
                   <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-3xl overflow-hidden border border-gray-100">
                     {viewingProfile.avatar.includes('data:image') ? <img src={viewingProfile.avatar} className="w-full h-full object-cover" alt="avatar" /> : viewingProfile.avatar}
                   </div>
                </div>
                <div className="text-center">
                    <h3 className="text-xl font-bold text-gray-900">{viewingProfile.name}</h3>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed px-4">{viewingProfile.bio}</p>
                </div>
                
                <div className="flex gap-4 my-6 border-y border-gray-50 py-4 justify-center">
                  <div className="text-center px-4">
                     <span className="block font-bold text-lg text-gray-800">128</span>
                     <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Seguidores</span>
                  </div>
                  <div className="text-center px-4 border-l border-gray-100">
                     <span className="block font-bold text-lg text-gray-800">45</span>
                     <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Seguindo</span>
                  </div>
                </div>

                {viewingProfile.id !== 'me' && (
                  <button 
                    onClick={() => toggleFollow(viewingProfile.id)}
                    className={`w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${
                      isFollowing(viewingProfile.id) 
                        ? 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500 shadow-none' 
                        : 'bg-gray-900 text-white hover:bg-black shadow-gray-200'
                    }`}
                  >
                    {isFollowing(viewingProfile.id) ? (
                      <><UserCheck size={18} /> Seguindo</>
                    ) : (
                      <><UserPlus size={18} /> Seguir</>
                    )}
                  </button>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Community;
